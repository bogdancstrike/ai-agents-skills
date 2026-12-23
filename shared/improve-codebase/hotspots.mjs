#!/usr/bin/env node
// Where work and bugs concentrate, from git history. Read-only.
// Usage (from the repo): node hotspots.mjs [--commits 500] [--top 30] [path ...]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { commits: { type: 'string', default: '500' }, top: { type: 'string', default: '30' } },
});
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
const root = git('rev-parse', '--show-toplevel').trim();
const tracked = new Set(git('-C', root, 'ls-files', '-z').split('\0'));
const FIX = /\b(fix(e[sd])?|bugs?|regress\w*|revert\w*|broken|crash\w*|leaks?|hang(s|ing)?|slow\w*|race|again|no longer|lost)\b/i;
const NOISE = /(^|\/)(package-lock\.json|bun\.lockb?|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|uv\.lock|go\.sum|composer\.lock|Gemfile\.lock)$|\.(png|jpe?g|gif|webp|svg|ico|woff2?|gz|zip|snap)$/i;

const log = git('log', '--no-merges', `-n${Number(values.commits)}`, '--name-only', '-z', '--format=%x01%s', '--', ...(positionals.length ? positionals : ['.']));
const files = new Map();
let commits = 0;
for (const entry of log.split('\x01').slice(1)) {
  commits += 1;
  const [subject, ...names] = entry.split('\0').map((s) => s.trim());
  for (const name of new Set(names)) {
    if (!name || !tracked.has(name) || NOISE.test(name)) continue;
    const f = files.get(name) || { name, changes: 0, fixes: 0 };
    f.changes += 1;
    if (FIX.test(subject)) f.fixes += 1;
    files.set(name, f);
  }
}
const rows = [...files.values()].sort((a, b) => (b.changes + 2 * b.fixes) - (a.changes + 2 * a.fixes)).slice(0, Number(values.top));
console.log(`${commits} commits read. "fixes" counts commits whose subject sounds like a repair: a hint, not a fact.\n`);
console.log('changes  fixes  lines  file');
for (const r of rows) {
  let lines = '-';
  try { lines = readFileSync(path.join(root, r.name), 'utf8').split('\n').length; } catch { /* submodule or unreadable */ }
  console.log(`${String(r.changes).padStart(7)}  ${String(r.fixes).padStart(5)}  ${String(lines).padStart(5)}  ${r.name}`);
}
