<h1 align="center">AI agents &amp; skills</h1>

<p align="center">
  <strong>A team of five agents and six codebase-review skills for Claude Code and Codex,<br>plus how to install the other tools I use with them.</strong>
</p>

<p align="center">
  <img alt="Claude Code" src="https://img.shields.io/badge/Claude%20Code-supported-D97757">
  <img alt="Codex" src="https://img.shields.io/badge/Codex-supported-111827">
  <img alt="Node.js 18.3 or newer" src="https://img.shields.io/badge/Node.js-%E2%89%A5%2018.3-5FA04E?logo=nodedotjs&logoColor=white">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">
  <a href="#what-is-inside">What is inside</a> ·
  <a href="#install">Install</a> ·
  <a href="#use">Use</a> ·
  <a href="#orca">Orca</a> ·
  <a href="docs/more-skills.md">More skills</a>
</p>

---

## What is inside

**Agents**, each with its own role and limits ([details](docs/agents.md)):

| Agent | Use it for |
| --- | --- |
| [`software-architect`](agents/software-architect.md) | Design, technology choices, ADRs, splitting work into tasks |
| [`implementation-engineer`](agents/implementation-engineer.md) | Features, fixes, refactoring, unit tests |
| [`qa-engineer`](agents/qa-engineer.md) | Integration, end-to-end, security and performance tests, release readiness |
| [`code-reviewer`](agents/code-reviewer.md) | Independent review before merging |
| [`devops-engineer`](agents/devops-engineer.md) | Docker, Kubernetes, CI/CD, observability, runbooks |

**Skills** that examine a codebase, show what they found as an HTML report, and build the improvement you pick ([details](docs/skills.md)):

| Skill | The question it answers |
| --- | --- |
| [`improve-codebase-features`](skills/improve-codebase-features/SKILL.md) | What is worth building next? |
| [`improve-codebase-testing`](skills/improve-codebase-testing/SKILL.md) | Which bugs would ship with every test green? |
| [`improve-codebase-ui-ux`](skills/improve-codebase-ui-ux/SKILL.md) | Where does the interface get in people's way? |
| [`improve-codebase-performance`](skills/improve-codebase-performance/SKILL.md) | What is slow, and what never ends? |
| [`improve-codebase-docs`](skills/improve-codebase-docs/SKILL.md) | What do the docs say that is no longer true? |
| [`improve-codebase-scalability`](skills/improve-codebase-scalability/SKILL.md) | What breaks first as users, data or servers grow? |

**[Principles](principles/AGENTS.md)**: the engineering rules the agents share, who is responsible for what, and the order of work.

## Install

You need Git, [Node.js](https://nodejs.org) 18.3 or newer, and [Claude Code](https://code.claude.com/docs) or [Codex](https://developers.openai.com/codex), logged in.

### 1. This repository

```bash
git clone https://github.com/bogdancstrike/ai-agents-skills.git
cd ai-agents-skills
```

| For | Run |
| --- | --- |
| Claude Code | `node install.mjs claude` |
| Codex | `node install.mjs codex` |
| Both | `node install.mjs all` |

They then work in all your projects. Add `--dry-run` to see what would change first, or `--only agents`, `--only skills`
or `--only principles` to install one part.

- Files it replaces are saved in `~/.ai-agents-skills-backup`.
- If you already have a `~/.claude/CLAUDE.md` or `~/.codex/AGENTS.md`, it is left alone. Add the text of
  [`principles/AGENTS.md`](principles/AGENTS.md) to it if you want the principles.
- The principles apply to **every** session, not only to these agents. The rule you may want to change is the 200-line limit per file.
- **In a single project**, copy both files from [`principles/`](principles) to its main folder. Codex and other tools read `AGENTS.md`;
  Claude Code reads `CLAUDE.md`, which holds one line that loads `AGENTS.md`. You keep the rules in one place.
- To update later: `git pull`, then run the same command again.

<details>
<summary>Where the files go</summary>

| | Claude Code | Codex |
| --- | --- | --- |
| Agents | `~/.claude/agents/*.md` | `~/.codex/agents/*.toml` |
| Skills | `~/.claude/skills/` | `~/.agents/skills/` |
| Files the skills share | `~/.claude/shared/` | `~/.agents/shared/` |
| Principles | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` |

One set of files serves both: the installer converts the agents and folder paths for Codex. To uninstall, delete what it added there.

</details>

### 2. Matt Pocock's skills

[mattpocock/skills](https://github.com/mattpocock/skills): test-driven development, debugging, code review, design interviews and more.
**The `improve-codebase` skills above need these.**

**Claude Code**

```bash
claude plugin install mattpocock-skills@claude-plugins-official
```

**Codex**

```bash
codex plugin marketplace add mattpocock/skills
codex plugin add mattpocock-skills@mattpocock
```

Then run his `setup-matt-pocock-skills` skill once in each repository where you use them.

### 3. ECC

[affaan-m/ECC](https://github.com/affaan-m/ECC): a large collection of agents, skills and commands for many languages and frameworks. Optional.

**Claude Code**

```bash
claude plugin marketplace add https://github.com/affaan-m/ECC
claude plugin install ecc@ecc
```

**Codex**

```bash
codex plugin marketplace add affaan-m/ECC
codex plugin add ecc@ecc
```

- Install it one way only. Do not also run its `install.sh`, or you get everything twice.
- It comes with hooks, small programs that run by themselves during a session. In Claude Code, `/plugin configure ecc@ecc` turns them off.
- With hundreds of skills it takes up part of every session's context. If you use little of it, disable it.

### 4. Check that it worked

Start a **new** session and ask: `Which agents and skills do you have?`

Diagram, video, Three.js and other skills I use are in [More skills](docs/more-skills.md).

## Use

**Agents**: ask for one by name, in Claude Code or Codex.

```text
Use the software-architect agent to plan a login with two-factor authentication.
Use the code-reviewer agent on my last commit.
```

**Several in a row**

```text
Have software-architect plan [feature] and show me the plan. After I approve it, have implementation-engineer build it,
then code-reviewer and qa-engineer check it in parallel, and implementation-engineer fix what they find.
```

**Skills**: they start only when you call them, alone or with an area to focus on.

| Claude Code | Codex |
| --- | --- |
| `/improve-codebase-performance` | `$improve-codebase-performance` |
| `/improve-codebase-ui-ux the checkout` | `$improve-codebase-ui-ux the checkout` |

Every agent uses its own tokens, and a full skill run on a large repository can take a while. Start with one agent, or one area.

## Orca

[Orca](https://orca.dev) is a desktop app for running several coding agents side by side, each in its own Git worktree. It uses the
Claude Code and Codex you already have, so everything installed above works in it.

### Install Orca

[**Download it from orca.dev**](https://orca.dev/download) for macOS, Windows or Linux, or use a package manager:

```bash
brew install --cask stablyai/orca/orca   # macOS; use the full name, plain "orca" is another program
yay -S stably-orca-bin                   # Arch Linux
```

Open it and add your first repository. To run the agents as a team that talk to each other, each in its own pane, turn on
**Claude Agent Teams** in Settings → Agents, then choose it when you start an agent ([example](docs/agents.md#as-a-team-that-talks-to-each-other-experimental)).

### Install the Taiga plugin

[orca-taiga](https://github.com/bogdancstrike/orca-taiga) puts your [Taiga](https://taiga.io) boards in Orca's sidebar. You hand a story to an agent,
and when it finishes, the pull request opens and Taiga is updated. It is an unofficial community plugin.

1. Open **[its page on orca.dev](https://orca.dev/plugins/bogdancstrike/orca-taiga)** and press **Open in Orca**.
2. Press **Install**, read the access it asks for, and approve it.
3. Open a workspace, click the board icon in the right sidebar, and log in with your Taiga account.

It needs Orca 1.4.291 or newer, and the [GitHub CLI](https://cli.github.com), logged in, to open pull requests.

## Repository layout

```text
agents/       the five agents
skills/       the six improve-codebase skills
shared/       report template and scripts the skills share
principles/   shared engineering rules (AGENTS.md, and a CLAUDE.md that loads it)
docs/         details on the agents, the skills and other collections
install.mjs   the installer; lib/ converts files for Codex, test/ has its tests
```

To change something, edit it here, run `node --test test/*.test.mjs`, and install again.

## Credits

The `improve-codebase` skills follow the approach of `improve-codebase-architecture` from [Matt Pocock's skills](https://github.com/mattpocock/skills) (MIT).
The other collections belong to their authors and are linked, not copied. This repository is [MIT licensed](LICENSE).
