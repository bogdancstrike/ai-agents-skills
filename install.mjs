#!/usr/bin/env node
// Copies the agents, skills and principles of this repository into Claude Code and Codex.
// Usage: node install.mjs <claude|codex|all> [--only agents,skills,principles] [--dry-run]
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { toCodexAgent, toCodexSkill } from './lib/codex.mjs';

const PARTS = ['agents', 'skills', 'principles'];
const USAGE = `Usage: node install.mjs <claude|codex|all> [--only ${PARTS.join(',')}] [--dry-run]`;
const repo = path.dirname(fileURLToPath(import.meta.url));
const home = os.homedir();

function fail(message) {
  console.error(`${message}\n${USAGE}`);
  process.exit(2);
}

function readOptions() {
  let parsed;
  try {
    parsed = parseArgs({ allowPositionals: true, options: { only: { type: 'string' }, 'dry-run': { type: 'boolean', default: false } } });
  } catch (error) { fail(error.message); }
  const [target, ...rest] = parsed.positionals;
  if (!['claude', 'codex', 'all'].includes(target) || rest.length) fail('Say where to install: claude, codex or all.');
  const parts = parsed.values.only?.split(',').map((part) => part.trim()) ?? PARTS;
  const unknown = parts.filter((part) => !PARTS.includes(part));
  if (unknown.length) fail(`Unknown part: ${unknown.join(', ')}`);
  return { tools: target === 'all' ? ['claude', 'codex'] : [target], parts, dryRun: parsed.values['dry-run'] };
}

const listFiles = (dir) => readdirSync(path.join(repo, dir), { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? listFiles(path.join(dir, entry.name)) : path.join(dir, entry.name)));
const read = (file) => readFileSync(path.join(repo, file), 'utf8');

/** Every file to write for one tool: where it goes and what it holds. */
function plan(tool, parts) {
  const codex = tool === 'codex';
  const toolHome = codex ? process.env.CODEX_HOME || path.join(home, '.codex') : path.join(home, '.claude');
  const skillHome = path.join(home, codex ? '.agents' : '.claude');
  const files = [];
  if (parts.includes('agents')) {
    for (const file of listFiles('agents')) {
      const name = path.basename(file, '.md');
      files.push({ to: path.join(toolHome, 'agents', codex ? `${name}.toml` : `${name}.md`), text: codex ? toCodexAgent(read(file)) : read(file) });
    }
  }
  if (parts.includes('skills')) {
    for (const file of [...listFiles('skills'), ...listFiles('shared')]) {
      files.push({ to: path.join(skillHome, file), text: codex ? toCodexSkill(read(file)) : read(file) });
    }
  }
  if (parts.includes('principles')) {
    files.push({ to: path.join(toolHome, codex ? 'AGENTS.md' : 'CLAUDE.md'), text: read('principles/AGENTS.md'), keepExisting: true });
  }
  return files;
}

const { tools, parts, dryRun } = readOptions();
const backup = path.join(home, '.ai-agents-skills-backup', new Date().toISOString().replace(/[:.]/g, '-'));
for (const tool of tools) {
  const count = { new: 0, updated: 0, unchanged: 0 };
  for (const { to, text, keepExisting } of plan(tool, parts)) {
    const exists = existsSync(to);
    if (exists && readFileSync(to, 'utf8') === text) { count.unchanged += 1; continue; }
    if (exists && keepExisting) {
      console.log(`Kept your own ${to}. To use these principles too, add the text of principles/AGENTS.md to it.`);
      continue;
    }
    count[exists ? 'updated' : 'new'] += 1;
    if (dryRun) { console.log(`would ${exists ? 'replace' : 'create'} ${to}`); continue; }
    if (exists) {
      const saved = path.join(backup, tool, path.relative(home, to).replaceAll('..', '_'));
      mkdirSync(path.dirname(saved), { recursive: true });
      copyFileSync(to, saved);
    }
    mkdirSync(path.dirname(to), { recursive: true });
    writeFileSync(to, text);
  }
  console.log(`${tool}: ${count.new} new, ${count.updated} updated, ${count.unchanged} unchanged${dryRun ? ' (dry run, nothing written)' : ''}`);
}
if (existsSync(backup)) console.log(`The files that were replaced are saved in ${backup}`);
if (!dryRun) console.log('Start a new session to use them.');
