#!/usr/bin/env node
// tools/migrate.mjs - applies data migrations (tools/migrations/NNN-*.mjs) to a data folder.
//
//   node tools/migrate.mjs                         list applied / pending
//   node tools/migrate.mjs --auto                  back up the data folder, then apply every
//                                                  pending AUTO migration (the launchers run this)
//   node tools/migrate.mjs <id|NNN> [options]      run one migration (also re-runs an applied one)
//   node tools/migrate.mjs --list --json           machine-readable status
//
// Common options: --data-dir <dir> (default: DASHBOARD_DATA_DIR, then <repo>/data),
//                 --dry-run (print what would change, write nothing).
// Exit codes: 0 ok (also when another computer has the data folder open: the
// pending migrations are skipped and the reason printed), 1 a migration failed,
// 2 the legacy folder must be copied first (001).
//
// Migration 001-data-dir is never applied automatically: copying the old
// state/ folder is a one-time step the user runs on purpose.

import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { guardLaunch } from '../lib/update-guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// The launchers run this first. An update cut off part-way (the app folder half old, half new), or one an earlier
// start could not finish, is put back before any other app file loads (lib/update-guard.mjs, Node stdlib only), and
// then the previous version's own copy of this script runs instead.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes('--auto')) {
  const g = await guardLaunch({ repoRoot: join(HERE, '..') });
  if (g.message) console.log(`\n  ${g.message}`);
  if (g.go === 'fail') process.exit(1);
  if (g.go === 'rerun') {
    const again = spawnSync(process.execPath, [...process.execArgv, ...process.argv.slice(1)], { stdio: 'inherit' });
    process.exit(again.status == null ? 1 : again.status);
  }
}
const { copyTree } = await import('../lib/fsutil.mjs');
const { resolveDataDir, dataPaths, ensureDataDir, legacyStatus } = await import('../lib/datadir.mjs');
const { movedAwayNotice, movedAwayText } = await import('../lib/relocate/index.mjs');
const { applyMigration, loadApplied } = await import('./migrations/_lib.mjs');
const { othersLive, seenText } = await import('../lib/hosts.mjs');
const MIG_DIR = join(HERE, 'migrations');
const BACKUP_KEEP = 5;

// The steps that moved gardens of the old maps are gone (the page does it: lib/garden-move.mjs). An updater before 4.3 leaves their files lying
// here, and they ask for code that is no longer there, so they are never loaded.
const DROPPED = /^10[0-4]-garden-/;
export async function loadMigrations(dir = MIG_DIR) {
  const files = readdirSync(dir).filter(f => /^\d{3}-[a-z0-9-]+\.mjs$/.test(f) && !DROPPED.test(f)).sort();
  const mods = [];
  for (const f of files) {
    const m = await import(pathToFileURL(join(dir, f)).href);
    if (m.id !== f.replace(/\.mjs$/, '')) throw new Error(`${f}: export const id must be '${f.replace(/\.mjs$/, '')}'`);
    if (typeof m.run !== 'function') throw new Error(`${f}: must export async function run(ctx)`);
    mods.push({ id: m.id, description: m.description || '', auto: m.auto !== false, run: m.run });
  }
  return mods;
}

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');

/** Copy the data folder (minus bulky derived folders) to <data>/backups/pre-migrate-<stamp>/. */
export async function backupDataDir(dataDir, { onFile } = {}) {
  const p = dataPaths(dataDir);
  const dest = join(p.backups, `pre-migrate-${stamp()}`);
  const skip = (rel, isDir) => {
    const r = rel.replace(/\\/g, '/');
    // secrets/: an old <data>/secrets never gets a copy inside the (shared) data folder;
    // hosts/: other computers' presence files are not data; update-backup/: the previous version of the app, thousands of files
    return (isDir && (r === 'backups' || r === 'logs' || r === 'state/backups' || r === 'state/sync-backups' || r === 'secrets' || r === 'hosts' || r === 'update-backup'
      || r === 'finance/_system/backups' || /(^|\/)__pycache__$/.test(r))) || /\.lock$/.test(r);
  };
  const r = await copyTree(p.root, dest, { skip, onFile });
  const { readdir, rm } = await import('node:fs/promises');
  const old = (await readdir(p.backups)).filter(n => n.startsWith('pre-migrate-')).sort();
  for (const n of old.slice(0, Math.max(0, old.length - BACKUP_KEEP))) await rm(join(p.backups, n), { recursive: true, force: true });
  return { dest, files: r.copied.length };
}

/**
 * Apply pending auto migrations. Returns {status, applied:[...]}.
 * status 'other-computer' (with host, pending): another computer has this
 * data folder open (lib/hosts.mjs), so nothing is migrated now - rewriting the
 * shared files under it would fight its saves. They run at a later start.
 * opts.othersLive() (tests) replaces the presence check.
 */
export async function autoMigrate({ dataDir, dryRun = false, log = console.log, argv = [], repoRoot, othersLive: others } = {}) {
  const legacy = legacyStatus({ dataDir, ...(repoRoot ? { repoRoot } : {}) });
  if (legacy) return { status: 'legacy', legacy, applied: [] };
  // A move took this folder away (lib/relocate/): never set up an empty one in its place.
  const away = argv.includes('--fresh') ? null : movedAwayNotice(dataDir);
  if (away) return { status: 'moved', moved: away, applied: [] };
  const mods = await loadMigrations();
  if (existsSync(dataPaths(dataDir).root)) {
    const live = typeof others === 'function' ? others() : othersLive(dataDir);
    if (live.length) {
      const done0 = new Set((await loadApplied(dataPaths(dataDir))).applied.map(a => a.id));
      const pending = mods.filter(m => m.auto && !done0.has(m.id)).map(m => m.id);
      if (pending.length) return { status: 'other-computer', host: live[0], pending, applied: [] };
    }
  }
  // A new data folder (missing or empty): the migrations only set it up, so
  // there is nothing to back up and no upgrade to report step by step.
  const root = dataPaths(dataDir).root;
  const fresh = !existsSync(root) || !readdirSync(root).length;
  if (!dryRun) await ensureDataDir(dataDir);
  const done = new Set((await loadApplied(dataPaths(dataDir))).applied.map(a => a.id));
  const pending = mods.filter(m => m.auto && !done.has(m.id));
  if (!pending.length) return { status: 'up-to-date', applied: [] };
  const quiet = fresh && !dryRun;
  if (quiet) log('  A new data folder: setting it up.');
  else if (!dryRun) {
    log('  Making a safety copy of your data first. Please leave this window open: OpenDash starts by itself afterwards.');
    let said = Date.now();
    const b = await backupDataDir(dataDir, { onFile: (n, of) => { if (n < of && Date.now() - said > 3000) { said = Date.now(); log(`    ${n} of ${of} files copied`); } } });
    log(`  backed up the data folder (${b.files} files) to ${b.dest}`);
  }
  const applied = [];
  for (const m of pending) {
    if (!quiet) log(`  ${dryRun ? 'would apply' : 'applying'} ${m.id}: ${m.description}`);
    const r = await applyMigration(m, { dataDir, dryRun, argv, repoRoot, log: quiet ? () => {} : (s) => log('    ' + s) });
    if (!quiet) for (const n of r.notes || []) log('    - ' + n);
    applied.push({ id: m.id, changed: !!r.changed });
  }
  return { status: 'applied', applied, ...(quiet ? { fresh: true } : {}) };
}

async function main(argv) {
  const dataDir = resolveDataDir({ argv });
  const dryRun = argv.includes('--dry-run');
  const asJson = argv.includes('--json');
  const positional = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && !['--auto', '--dry-run', '--json', '--list', '--force'].includes(argv[i - 1])));

  if (argv.includes('--auto')) {
    console.log(`\n  Checking data migrations (${dataDir})${dryRun ? ' [dry run]' : ''}`);
    const r = await autoMigrate({ dataDir, dryRun, argv });
    if (r.status === 'legacy') {
      console.error(`\n  Your data is still in the old folder (${r.legacy.legacyStateDir}).`);
      console.error(`  Copy it into the data folder once with:\n\n     ${r.legacy.command}\n`);
      console.error('  Add --finance-from "<folder>" to bring a finance folder along, and --dry-run to preview.\n');
      process.exitCode = 2;
      return;
    }
    if (r.status === 'moved') {
      console.error(`\n${movedAwayText(r.moved)}\n`);
      process.exitCode = 2;
      return;
    }
    if (r.status === 'other-computer') {
      // Exit 0: the launcher goes on and the server starts with its banner (a
      // non-zero code would stop it, and under the hidden autostart nobody would see why).
      console.log(`  OpenDash is open on ${r.host.hostname} (seen ${seenText(r.host.lastSeenMs)}): ${r.pending.length} pending migration(s) skipped`);
      console.log('  so the two computers don\'t overwrite each other. They run at the next start once it is closed there.\n');
      return;
    }
    console.log(r.status === 'up-to-date' ? '  Data is up to date.\n' : r.fresh ? '  Data folder ready.\n' : `  Applied ${r.applied.length} migration(s).\n`);
    return;
  }

  const mods = await loadMigrations();
  if (positional.length) {
    const want = positional[0];
    const m = mods.find(x => x.id === want || x.id.startsWith(want + '-'));
    if (!m) { console.error(`  No migration '${want}'. Known: ${mods.map(x => x.id).join(', ')}`); process.exitCode = 1; return; }
    console.log(`\n${m.id}${dryRun ? ' (dry run: nothing will be written)' : ''}\n  ${m.description}\n  data folder: ${dataDir}\n`);
    const r = await applyMigration(m, { dataDir, dryRun, argv });
    for (const n of r.notes || []) console.log('  - ' + n);
    console.log(`\n  ${r.changed ? (dryRun ? 'Would change data.' : 'Done.') : 'Nothing to do.'}\n`);
    return;
  }

  const applied = (await loadApplied(dataPaths(dataDir))).applied;
  const legacy = legacyStatus({ dataDir });
  const rows = mods.map(m => ({ id: m.id, auto: m.auto, applied: applied.find(a => a.id === m.id)?.at || null, description: m.description }));
  if (asJson) { console.log(JSON.stringify({ dataDir, legacy: !!legacy, migrations: rows }, null, 1)); return; }
  console.log(`\n  Data folder: ${dataDir}${legacy ? '\n  (old state/ folder not copied yet: ' + legacy.command + ')' : ''}\n`);
  for (const r of rows) console.log(`  ${r.applied ? 'applied ' + r.applied.slice(0, 16) : (r.auto ? 'PENDING          ' : 'manual           ')}  ${r.id}  ${r.description}`);
  console.log('');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch(e => { console.error(`\n  Migration failed: ${e.message}\n  Your data folder backup is in <data>/backups/.\n`); process.exitCode = 1; });
}
