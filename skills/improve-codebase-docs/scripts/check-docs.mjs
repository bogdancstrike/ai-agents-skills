#!/usr/bin/env node
// Lists claims in Markdown that a machine can refute: dead relative links and anchors, missing paths, undefined scripts.
// Usage (from the repo): node check-docs.mjs [path ...]     Read-only. Exits 0; its output is leads, not verdicts.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const root = git('rev-parse', '--show-toplevel').trim();
const where = process.argv.slice(2).map((p) => path.relative(root, path.resolve(p)) || '.');
process.chdir(root);
const list = (...a) => git('ls-files', '-z', '--cached', '--others', '--exclude-standard', ...a).split('\0').filter((f) => f && existsSync(f));
const all = list();
const docs = (where.length ? list('--', ...where) : all).filter((f) => /\.(md|mdx|markdown)$/i.test(f));

const known = new Set(all);
for (const f of all) for (let d = path.dirname(f); d !== '.'; d = path.dirname(d)) known.add(d);
const tails = new Set(); // "rpc/files.rs" is a fair way to name "native/src/rpc/files.rs"
for (const f of known) { const s = f.split('/'); for (let i = 1; i < s.length; i += 1) tails.add(s.slice(i).join('/')); }
const tops = new Set(all.map((f) => f.split('/')[0]));

const scripts = new Set();
for (const f of all.filter((n) => path.basename(n) === 'package.json')) {
  try { Object.keys(JSON.parse(readFileSync(f, 'utf8')).scripts || {}).forEach((s) => scripts.add(s)); } catch { /* not valid JSON */ }
}
const targets = new Set();
for (const f of all.filter((n) => /(^|\/)(GNU)?makefile$/i.test(n))) {
  for (const m of readFileSync(f, 'utf8').matchAll(/^([\w./-]+)\s*:(?!=)/gm)) targets.add(m[1]);
}

const slug = (s) => s.replace(/<[^>]+>/g, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').trim().toLowerCase()
  .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-');
const anchorCache = new Map();
function anchors(file) {
  if (anchorCache.has(file)) return anchorCache.get(file);
  const out = new Set(['', 'top']);
  const seen = new Map();
  let fence = '';
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1]; else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = ''; return; }
    if (fence) return;
    const h = line.match(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/) || (/^ {0,3}(=+|-{2,})\s*$/.test(lines[i + 1] || '') && line.trim() ? [0, line] : null);
    if (h) {
      const s = slug(h[1]); const n = seen.get(s) || 0;
      seen.set(s, n + 1); out.add(n ? `${s}-${n}` : s);
    }
    for (const m of line.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) out.add(m[1].toLowerCase());
  });
  anchorCache.set(file, out);
  return out;
}
const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

const leads = [];
for (const doc of docs) {
  let fence = '';
  readFileSync(doc, 'utf8').split(/\r?\n/).forEach((line, i) => {
    const add = (kind, what) => leads.push({ kind, at: `${doc}:${i + 1}`, what });
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) { if (!fence) fence = f[1]; else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = ''; return; }

    const code = fence ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    for (const c of code) {
      for (const m of c.matchAll(/\b(?:npm|pnpm|yarn|bun) run ([\w:.-]+)/g)) {
        if (scripts.size && !scripts.has(m[1]) && !/\.\w+$/.test(m[1])) add('undefined script', m[0]);
      }
      const mk = c.match(/^\s*\$?\s*make ([a-z][\w-]*)\s*$/);
      if (mk && targets.size && !targets.has(mk[1])) add('undefined make target', mk[0].trim());
    }
    if (fence) return;

    for (const c of code) {
      const p = c.replace(/^\.\//, '').replace(/:\d+(-\d+)?$/, '').replace(/\/$/, '');
      if (!/^[\w.@-]+(\/[\w.@-]+)+$/.test(p) || !(tops.has(p.split('/')[0]) || /\.[a-z]{1,5}$/i.test(p))) continue;
      const here = path.normalize(path.join(path.dirname(doc), p));
      if (!known.has(p) && !known.has(here) && !tails.has(p) && !existsSync(p) && !existsSync(here)) add('missing path', c);
    }
    const text = line.replace(/`[^`]*`/g, '');
    const links = [...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^)]*)?\)/g), ...text.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/g), ...text.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)];
    for (const [, url] of links) {
      if (/^([a-z][\w+.-]*:|\/\/)/i.test(url)) continue;
      const [file, hash = ''] = url.split('#');
      const clean = decode(file.split('?')[0]);
      const target = !clean ? doc : path.normalize(clean.startsWith('/') ? clean.slice(1) : path.join(path.dirname(doc), clean));
      if (target.startsWith('..')) continue; // e.g. ../../issues on GitHub
      if (!existsSync(target)) add('dead link', url);
      else if (hash && /\.(md|markdown)$/i.test(target) && !anchors(target).has(decode(hash).toLowerCase())) add('dead anchor', url);
    }
  });
}

console.log(`${docs.length} documents read, ${leads.length} leads. Open each before calling it wrong: examples and history are allowed to name things that are gone.`);
for (const kind of [...new Set(leads.map((l) => l.kind))].sort()) {
  const some = leads.filter((l) => l.kind === kind);
  console.log(`\n${kind} (${some.length})`);
  for (const l of some) console.log(`  ${l.at}  ${l.what}`);
}
