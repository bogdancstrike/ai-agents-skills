import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { toCodexAgent } from '../lib/codex.mjs';

const installer = fileURLToPath(new URL('../install.mjs', import.meta.url));

function sandbox(t) {
  const home = mkdtempSync(path.join(os.tmpdir(), 'ai-agents-skills-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  delete env.CODEX_HOME;
  return {
    at: (...parts) => path.join(home, ...parts),
    run: (...args) => spawnSync(process.execPath, [installer, ...args], { env, encoding: 'utf8' }),
  };
}

test('installs everything for Claude Code and nothing for Codex', (t) => {
  const { at, run } = sandbox(t);
  assert.equal(run('claude').status, 0);
  assert.equal(readdirSync(at('.claude/agents')).length, 5);
  assert.equal(readdirSync(at('.claude/skills')).length, 6);
  assert.ok(existsSync(at('.claude/shared/improve-codebase/REPORT.md')));
  assert.match(readFileSync(at('.claude/CLAUDE.md'), 'utf8'), /# Engineering principles/);
  assert.ok(!existsSync(at('.codex')) && !existsSync(at('.agents')));
});

test('installs for Codex with its own formats and folders', (t) => {
  const { at, run } = sandbox(t);
  assert.equal(run('codex').status, 0);
  assert.match(readFileSync(at('.codex/agents/code-reviewer.toml'), 'utf8'), /^name = "code-reviewer"$/m);
  assert.match(readFileSync(at('.codex/AGENTS.md'), 'utf8'), /# Engineering principles/);
  const skill = readFileSync(at('.agents/skills/improve-codebase-ui-ux/SKILL.md'), 'utf8');
  assert.match(skill, /~\/\.agents\/shared\/improve-codebase/);
  assert.doesNotMatch(skill, /~\/\.claude/);
  assert.match(readFileSync(at('.agents/skills/improve-codebase-docs/SKILL.md'), 'utf8'), /`AGENTS\.md` and `CLAUDE\.md`/);
  assert.ok(!existsSync(at('.claude')));
});

test('a second run changes nothing', (t) => {
  const { at, run } = sandbox(t);
  run('all');
  const again = run('all').stdout;
  assert.match(again, /claude: 0 new, 0 updated/);
  assert.match(again, /codex: 0 new, 0 updated/);
  assert.ok(!existsSync(at('.ai-agents-skills-backup')));
});

test('saves a file before replacing it and never replaces your CLAUDE.md', (t) => {
  const { at, run } = sandbox(t);
  mkdirSync(at('.claude/agents'), { recursive: true });
  writeFileSync(at('.claude/agents/qa-engineer.md'), 'my version');
  writeFileSync(at('.claude/CLAUDE.md'), 'my rules');
  assert.match(run('claude').stdout, /1 updated/);
  assert.equal(readFileSync(at('.claude/CLAUDE.md'), 'utf8'), 'my rules');
  const [stamp] = readdirSync(at('.ai-agents-skills-backup'));
  assert.equal(readFileSync(at('.ai-agents-skills-backup', stamp, 'claude/.claude/agents/qa-engineer.md'), 'utf8'), 'my version');
});

test('--dry-run writes nothing and --only limits the parts', (t) => {
  const { at, run } = sandbox(t);
  run('all', '--dry-run');
  assert.ok(!existsSync(at('.claude')) && !existsSync(at('.codex')) && !existsSync(at('.agents')));
  run('claude', '--only', 'agents');
  assert.deepEqual(readdirSync(at('.claude')), ['agents']);
});

test('refuses a wrong target, part or option', (t) => {
  const { run } = sandbox(t);
  for (const args of [[], ['cursor'], ['claude', '--only', 'hooks'], ['claude', '--force']]) assert.equal(run(...args).status, 2);
});

test('an agent without front matter is an error', () => {
  assert.throws(() => toCodexAgent('no front matter'), /front matter/);
});
