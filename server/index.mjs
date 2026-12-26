// server/index.mjs - boots the dashboard server. `node serve.mjs` calls main().
//
//   node serve.mjs [--port 4173] [--no-open] [--data-dir <dir>]
//                  [--finance-dir <dir>] [--state-dir <dir>] [--fresh]
//
//   --data-dir      the user's data folder (default: DASHBOARD_DATA_DIR, then <repo>/data)
//   --finance-dir   override the finance folder (default: config.financeDir, then <data>/finance)
//   --state-dir     override only the state folder (old test setups)
//   --fresh         start even though the data dir is empty and a legacy state/ exists
//
// Serves index.html (with the public config injected) and the /api routes from
// server/routes/*.mjs. Binds 127.0.0.1 only. Node stdlib only.
//
// Restarts (server/lifecycle.mjs): a replacement started by a restart gets
// DASHBOARD_RESPAWN_WAIT and keeps retrying the port that long instead of
// deciding "already running" (the old server may not have let go yet). A port
// held by another program, or data that still has to be moved, exits with 78
// (a set-up problem the supervisor does not retry).

import { createServer } from 'node:http';
import { readdir, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { installSpawnGuard } from '../lib/spawn-guard.mjs';
installSpawnGuard();   // in a test process, never start a real AI agent CLI (lib/spawn-guard.mjs)
import {
  REPO_ROOT, argValue, resolveDataDir, dataPaths, ensureDataDir, loadConfig, saveConfig, publicConfig, legacyStatus, DEFAULT_CONFIG,
} from '../lib/datadir.mjs';
import { writeProfile } from '../lib/profile.mjs';
import { setRunnerLogger, setCliPath, setCliDataRoot } from '../lib/claude-runner.mjs';
import { loadEnvFiles } from '../lib/env-files.mjs';
import { aiStatus, setDefaultModel } from '../lib/ai.mjs';
import { initGoogle } from '../lib/google.mjs';
import { secretStore } from '../lib/secret-store.mjs';
import { migrateLegacySecrets } from '../lib/devicedir.mjs';
import { createPresence, createWriteGate, othersLive } from '../lib/hosts.mjs';
import { createMoveGate } from '../lib/relocate/gate.mjs';
import { movedAwayNotice, movedAwayText } from '../lib/relocate/index.mjs';
import { initFinance, financeAvailable, cleanupPartials } from '../lib/finance.mjs';
import { createApp } from './router.mjs';
import { createLogger } from './log.mjs';
import { createStateStore } from './state-store.mjs';
import { send, hostAllowed } from './http.mjs';
import { APP_SCRIPT_PATH, createAppShell } from './app-shell.mjs';
import { gardenWorldTag } from '../lib/garden-world-fence.mjs';
import { EXIT, initLifecycle, lastStopFromLog, readTail } from './lifecycle.mjs';

export async function main(argv = process.argv.slice(2)) {
  const has = (f) => argv.includes(f);
  const life = initLifecycle();
  const respawnWaitMs = Math.min(60000, Math.max(0, Number(process.env.DASHBOARD_RESPAWN_WAIT) || 0));
  delete process.env.DASHBOARD_RESPAWN_WAIT;
  const port = Number(argValue(argv, '--port')) || 4173;
  const open = !has('--no-open');
  const dataDir = resolveDataDir({ argv });

  // No silent migration: a data dir without state next to a legacy state/
  // folder means the user has not moved their data yet.
  const legacy = (has('--fresh') || argValue(argv, '--state-dir')) ? null : legacyStatus({ dataDir });
  if (legacy) {
    console.error(`
  Your OpenDash data is still in the old place:
     ${legacy.legacyStateDir}
  and the data folder has no state yet:
     ${legacy.dataDir}

  Copy it into the data folder once (nothing is moved or deleted) with:

     ${legacy.command}

  Add  --finance-from "<folder>"  to copy a finance folder that lives elsewhere.
  Add  --dry-run  to see what it would do first.
  (Or start empty on purpose with --fresh.)
`);
    process.exitCode = EXIT.CONFIG;
    return null;
  }

  // A move took this folder away (lib/relocate/): never start an empty one in its place.
  const away = has('--fresh') ? null : movedAwayNotice(dataDir);
  if (away) {
    console.error(`\n${movedAwayText(away)}\n`);
    process.exitCode = EXIT.CONFIG;
    return null;
  }

  const paths = await ensureDataDir(dataDir);
  // Optional environment overrides (lib/env-files.mjs): this computer's own
  // .env and <app>/.env set anything (e.g. CLAUDE_CLI_PATH, PYTHON); the data
  // folder's .env (it may be synced) only sets harmless sign-in app IDs.
  // Variables already set in the environment win.
  loadEnvFiles({ dataDir: paths.root, appDir: REPO_ROOT, log: (m) => console.error(`  ${m}`) });
  setCliDataRoot(paths.root);   // CLAUDE_CLI_PATH may never point into the data folder
  setCliPath(null);   // re-resolve the claude executable with the loaded environment
  const stateDir = argValue(argv, '--state-dir') ? resolve(argValue(argv, '--state-dir')) : paths.stateDir;
  const log = createLogger(paths.serverLog);
  // Why the previous server stopped: handed over by a restart, else read from the log.
  if (!life.lastStopReason) life.lastStopReason = lastStopFromLog(readTail(paths.serverLog));
  let config = await loadConfig(dataDir);
  setDefaultModel(config.ai.model);
  setRunnerLogger(({ profile, model, ms, ok, code }) => log(ok ? 'info' : 'warn', `claude ${profile} ${model} ${ms}ms ${ok ? 'ok' : code}`));

  // Start-up work that runs in the background (cleanup, the AI probe, MCP
  // discovery). close() waits for it, so nothing writes to the data folder
  // after close() has returned; settled() lets a caller wait for it too.
  const background = new Set();
  const track = (p) => {
    const q = Promise.resolve(p).catch(() => {}).finally(() => background.delete(q));
    background.add(q);
    return q;
  };
  const settled = async () => { while (background.size) await Promise.all([...background]); };

  const financeDir = resolve(argValue(argv, '--finance-dir') || process.env.DASHBOARD_FINANCE_DIR || config.financeDir || paths.finance);
  initFinance(financeDir, { currency: config.currency });
  track(cleanupPartials());
  let version = '0';
  try { version = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')).version || '0'; } catch { /* no package.json */ }

  // Two computers on one (OneDrive) data folder (lib/hosts.mjs): this computer's
  // presence file (written once the server listens: server/routes/hosts.mjs), and
  // the gate that pauses state writes while another computer that was already
  // open is still there. Never an exit: under the hidden autostart nobody would
  // see why; the page shows a banner with "Use here anyway" instead.
  let presence = null;
  try { presence = createPresence({ dataDir: paths.root, version, log }); }
  catch (e) { log('warn', `hosts: this computer's id could not be made (${e.code || e.message}); other computers are still checked`); }
  const othersNow = () => (presence ? presence.others() : othersLive(paths.root));
  const hostGate = createWriteGate({ others: othersNow });
  const atStart = hostGate.init();
  if (atStart.paused) log('warn', `another computer (${atStart.by.hostname}) has this data folder open: changes are paused until it closes or the user chooses "Use here anyway"`);
  // An old <data>/secrets moves to this computer once, never while another computer is live (lib/devicedir.mjs).
  try { migrateLegacySecrets(paths.root, { othersLive: othersNow, log }); }
  catch (e) { log('warn', `secrets: moving <data>/secrets to this computer stopped (${e.code || e.message}); it finishes at the next start`); }
  initGoogle(secretStore(paths.root));   // this computer's sign-ins (lib/secret-store.mjs)
  // Writes also pause while Settings > Data moves the data folder (lib/relocate/gate.mjs).
  const moveGate = createMoveGate();
  const store = createStateStore({ stateDir, log, writeGate: () => { moveGate.check(); hostGate.check(); } });
  // The build id and delivered page share one file read until the build changes.
  const shell = createAppShell(join(REPO_ROOT, 'index.html'));
  function buildId() {
    try { return shell.buildId(); } catch { return null; }
  }

  const ctx = {
    // A new key at every start, put into the page it serves (server/actions/auth.mjs PAGE_KEY_HEADER).
    pageKey: randomBytes(32).toString('base64url'),
    port, dataDir, paths: { ...paths, stateDir }, repoRoot: REPO_ROOT, financeDir, log, store, version, lifecycle: life, buildId, track,
    hosts: { presence, gate: hostGate, others: othersNow }, moveGate,
    getConfig: () => config,
    // The person's part of the config follows them to their other computers (lib/profile.mjs).
    setConfig: async (patch) => { config = await saveConfig(dataDir, patch); setDefaultModel(config.ai.model); await writeProfile(paths.root, config, { defaults: DEFAULT_CONFIG }).catch((e) => log('warn', `profile: could not write profile.json (${e.code || e.message})`)); return config; },
  };
  const app = createApp(ctx);
  await registerRoutes(app);

  // Requests that arrive while start-up finishes (the onReady hooks: local
  // token, live sync, runtime.json) wait for it, so a client that finds the
  // port open never meets a half-started server.
  let started;
  const startup = new Promise((r) => { started = r; });
  // The saved garden's world tag (the page picks the matching layout as it loads) is only a hint: the state itself
  // loads through /api/state. It is parsed again only when the state file changed, and a file that cannot be read
  // right now (OneDrive or an antivirus holding it, or damaged with no good backup) never stops the page: the last
  // tag read is used, or none, and the page then goes by its own copy (94-garden-0catalog.js).
  let worldTag = null;   // {key, tag}
  async function savedWorldTag() {
    const st = await stat(store.file).catch(() => null);
    const key = st ? `${st.size}:${st.mtimeMs}` : 'none';
    if (worldTag && worldTag.key === key) return worldTag;
    try { worldTag = { key, tag: gardenWorldTag((await store.readObject())?.garden) }; }
    catch (e) { log('warn', `page: the state file could not be read for the garden's world (${(e && e.code) || 'error'}); the page goes by its own copy`); }
    return worldTag;
  }
  const server = createServer(async (req, res) => {
    await startup;
    try {
      if (await app.handle(req, res)) return;
      if (!hostAllowed(req, port)) return send(res, 421, 'misdirected request');
      const url = new URL(req.url, `http://localhost:${port}`);
      // Only the app itself is served. Nothing else in the repo (and nothing in
      // the data folder) is reachable over HTTP.
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'method not allowed');
      if (url.pathname === '/' || url.pathname === '/index.html') {
        const file = join(REPO_ROOT, 'index.html');
        if (!existsSync(file)) return send(res, 500, 'index.html is missing: run node build.mjs');
        // X-Dashboard-App: the offline-page worker (src/sw.js) keeps only a page with this mark.
        // Only the physical-world tag is bootstrapped. The state and all
        // progress still load through the ordinary versioned state routes.
        const wt = await savedWorldTag();
        return await shell.respond(req, res, { ...publicConfig(config), pageKey: ctx.pageKey, ...(wt ? { gardenSavedWorld: wt.tag } : {}) });
      }
      // The page's own big scripts, by the hash of their content (app-shell.mjs splitScripts): never a file path.
      const script = APP_SCRIPT_PATH.exec(url.pathname);
      if (script && await shell.respondScript(req, res, script[1])) return;
      if (url.pathname === '/favicon.ico') return send(res, 204, '');
      return send(res, 404, 'not found');
    } catch (err) {
      log('error', `unhandled: ${err && err.stack || err}`);
      if (!res.headersSent) send(res, 500, 'internal error');
    }
  });

  const waitUntil = Date.now() + respawnWaitMs;
  let retried = 0;
  server.on('error', async (e) => {
    if (e.code !== 'EADDRINUSE') { log('error', String(e)); process.exit(EXIT.CRASH); }
    // A replacement after a restart: the old server is still letting go of the port.
    if (Date.now() < waitUntil) {
      if (!retried++) log('info', `port ${port} is still in use; waiting up to ${Math.round(respawnWaitMs / 1000)} s for it`);
      setTimeout(() => server.listen(port, '127.0.0.1'), 400);
      return;
    }
    const url = `http://localhost:${port}/`;
    let mine = false;
    try {
      const r = await fetch(`${url}api/health`, { signal: AbortSignal.timeout(3000) });
      const h = await r.json();
      mine = !!(h && h.ok && (h.app === 'dashboard' || h.stateFile));
    } catch { /* not us, or not answering */ }
    if (mine) {
      console.log(`\n  OpenDash is already running.\n  ${open ? 'Opening' : 'It is at'} ${url}\n`);
      if (open) openBrowser(url);
      process.exit(0);
    }
    console.error(`\n  Port ${port} is in use by something that is not OpenDash.`);
    // .\ works in both cmd.exe and PowerShell (PowerShell will not run a bare
    // start-opendash.bat from the current folder); sh works without the +x flag.
    console.error(`  Start on a different port (in a terminal in the app folder):\n     ${process.platform === 'win32' ? '.\\start-opendash.bat' : 'sh start-opendash.sh'} --port ${port + 1}\n`);
    process.exit(EXIT.CONFIG);
  });

  // Loopback only: never reachable from the network.
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  const url = `http://localhost:${port}/`;
  console.log(`\n  OpenDash       ->  ${url}`);
  console.log(`  data folder    ->  ${paths.root}`);
  console.log(`  state file     ->  ${store.file}`);
  console.log(`  finances       ->  ${financeDir}${financeAvailable() ? '' : '  (not configured)'}`);
  console.log(`  log            ->  ${paths.serverLog}`);
  console.log(`\n  Ctrl+C to stop.\n`);
  log('info', `server started on ${url} (data ${paths.root}; pid ${process.pid}; ${life.supervised ? 'supervised' : 'not supervised'}${life.restartCount ? `; restart ${life.restartCount}` : ''})`);
  try { await app.runReady(); } // route files' onReady hooks (runtime.json, live sync)
  finally { started(); }
  if (open) openBrowser(url);
  track(aiStatus());            // warm the AI probe so /api/health answers fast
  const close = async () => {
    const closed = new Promise(r => server.close(r));
    await app.runClose();       // ends long-lived responses (SSE) so close() can finish
    server.closeIdleConnections?.();
    await closed;
    await settled();
    await log.flush();          // the last request lines
  };
  return { server, app, ctx, close, settled };
}

/** Load every server/routes/*.mjs (sorted) and let it register its routes. */
export async function registerRoutes(app, dir = join(REPO_ROOT, 'server', 'routes')) {
  const files = (await readdir(dir)).filter(f => f.endsWith('.mjs')).sort();
  for (const f of files) {
    const mod = await import(pathToFileURL(join(dir, f)).href);
    if (typeof mod.default !== 'function') throw new Error(`server/routes/${f} must export default function register(app)`);
    await mod.default(app);
  }
  return files;
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  try { spawn(cmd, [url], { detached: true, stdio: 'ignore' }).unref(); }
  catch { /* headless or no browser; the URL is printed anyway */ }
}
