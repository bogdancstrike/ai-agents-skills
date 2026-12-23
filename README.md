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

**And a seventh, by Matt Pocock**: [`improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md) asks which parts of the code are
harder to understand, change and test than they need to be. It inspired the six above, and I use it alongside them all the time. It is not copied
here: you get it with his skills in [step 3](#step-3-install-matt-pococks-skills).

**[Principles](principles/AGENTS.md)**: the engineering rules the agents share, who is responsible for what, and the order of work.

## Install

**Before you start**, you need Git, [Node.js](https://nodejs.org) 18.3 or newer, and [Claude Code](https://code.claude.com/docs) or
[Codex](https://developers.openai.com/codex), installed and logged in. Run the commands below in a normal terminal, not inside Claude Code or Codex.

### Step 1. Download this repository

```bash
git clone https://github.com/bogdancstrike/ai-agents-skills.git
cd ai-agents-skills
```

### Step 2. Install the agents and skills

Run **one** of these:

| You use | Run |
| --- | --- |
| Claude Code | `node install.mjs claude` |
| Codex | `node install.mjs codex` |
| Both | `node install.mjs all` |

This copies the five agents, the six skills and the shared rules to your home folder, so they work in **all** your projects. You do this once.

### Step 3. Install Matt Pocock's skills

The six `improve-codebase` skills use [his skills](https://github.com/mattpocock/skills) while they work, and his collection includes
`improve-codebase-architecture`, the seventh in the set. The agents do not need them.

| You use | Run |
| --- | --- |
| Claude Code | `claude plugin install mattpocock-skills@claude-plugins-official` |
| Codex | `codex plugin marketplace add mattpocock/skills`<br>`codex plugin add mattpocock-skills@mattpocock` |

### Step 4. Check that it worked

1. Open a terminal in any of your projects and start a **new** session: `claude` or `codex`.
2. Ask: `Which custom agents do you have?` The answer should include the five names, such as `software-architect`.
3. Type `/improve-codebase` in Claude Code, or `$improve-codebase` in Codex. The six skills should appear in the list, along with
   `improve-codebase-architecture` from Matt.

Nothing there? Close every open session and start a new one: agents and skills are read when a session starts.

<details>
<summary>Options, updating, and what happens to your own files</summary>

- **See the changes first:** add `--dry-run`. **Install one part:** add `--only agents`, `--only skills` or `--only principles`.
- **Update:** `git pull`, then run the command from step 2 again.
- **Files it replaces** are saved in `~/.ai-agents-skills-backup`.
- **Your own rules stay.** If you already have a `~/.claude/CLAUDE.md` or `~/.codex/AGENTS.md`, it is not changed. Add the text of
  [`principles/AGENTS.md`](principles/AGENTS.md) to it if you want these principles.
- **The principles apply to every session**, not only to these agents. The rule you may want to change is the 200-line limit per file.
- **Rules for a single project:** copy both files from [`principles/`](principles) to its main folder. Codex and other tools read `AGENTS.md`;
  Claude Code reads `CLAUDE.md`, which holds one line that loads `AGENTS.md`. You keep the rules in one place.
- **Uninstall:** delete the files from the folders below.

| | Claude Code | Codex |
| --- | --- | --- |
| Agents | `~/.claude/agents/*.md` | `~/.codex/agents/*.toml` |
| Skills | `~/.claude/skills/` | `~/.agents/skills/` |
| Files the skills share | `~/.claude/shared/` | `~/.agents/shared/` |
| Principles | `~/.claude/CLAUDE.md` | `~/.codex/AGENTS.md` |

One set of files serves both: the installer converts the agents and folder paths for Codex.

</details>

### Optional: ECC

[affaan-m/ECC](https://github.com/affaan-m/ECC) is a large collection of agents, skills and commands for many languages and frameworks. Nothing here needs it.

| You use | Run |
| --- | --- |
| Claude Code | `claude plugin marketplace add https://github.com/affaan-m/ECC`<br>`claude plugin install ecc@ecc` |
| Codex | `codex plugin marketplace add affaan-m/ECC`<br>`codex plugin add ecc@ecc` |

- Install it one way only. Do not also run its `install.sh`, or you get everything twice.
- It comes with hooks, small programs that run by themselves during a session. In Claude Code, `/plugin configure ecc@ecc` turns them off.
- With hundreds of skills it takes up part of every session's context. If you use little of it, disable it.

Diagram, video, Three.js and other collections are in [More skills](docs/more-skills.md).

## Use

| | Agents | Skills |
| --- | --- | --- |
| **What it is** | A specialist you give a task to | A guided process you start |
| **How to start it** | Name it in a normal sentence | Type its command |
| **Example** | `Use the code-reviewer agent on my last commit.` | `/improve-codebase-testing` |
| **What you get** | It works separately and reports back in the chat | A report in your browser; you pick what to build |

Always start `claude` or `codex` **in the folder of the project** you want to work on.

### Use an agent

Write what you want and which agent should do it. The same sentences work in Claude Code and Codex.

| When you want to | Write |
| --- | --- |
| Plan before building | `Use the software-architect agent to plan a login with two-factor authentication.` |
| Build or fix something | `Use the implementation-engineer agent to fix the failing test in the payments module.` |
| Test it properly | `Use the qa-engineer agent to test the checkout flow and tell me if it is ready to release.` |
| Get a second opinion | `Use the code-reviewer agent on my last commit.` |
| Package or deploy | `Use the devops-engineer agent to write a Dockerfile for this project.` |

**For a whole feature**, let them work one after another. Replace `[feature]` with yours:

```text
Have software-architect plan [feature] and show me the plan. After I approve it, have implementation-engineer build it,
then code-reviewer and qa-engineer check it in parallel, and implementation-engineer fix what they find.
```

For a small fix, `implementation-engineer` and then `code-reviewer` are enough. More, including agent teams: [the agents](docs/agents.md).

### Use a skill

Type the command. In Codex, write `$` instead of `/`.

| When you want to know | Claude Code | Codex |
| --- | --- | --- |
| What to build next | `/improve-codebase-features` | `$improve-codebase-features` |
| What your tests would miss | `/improve-codebase-testing` | `$improve-codebase-testing` |
| Where the interface annoys people | `/improve-codebase-ui-ux` | `$improve-codebase-ui-ux` |
| What is slow | `/improve-codebase-performance` | `$improve-codebase-performance` |
| Which docs are wrong | `/improve-codebase-docs` | `$improve-codebase-docs` |
| What breaks as you grow | `/improve-codebase-scalability` | `$improve-codebase-scalability` |
| Which code needs a better structure (by Matt) | `/mattpocock-skills:improve-codebase-architecture` | `$mattpocock-skills:improve-codebase-architecture` |

To look at one area only, which is faster, add it after the command: `/improve-codebase-performance the search page`

**Which one first?** On a project you want to clean up, a good order is `testing`, so that changes are safe, then `architecture`, so that the code is
easier to change, and then the one that matters most to you.

**What happens next**

1. It studies your project and checks each problem it finds. It may run your tests and the app.
2. It opens a report in your browser, with the findings ranked.
3. You answer in the chat which one you want, for example `Do number 2`.
4. It asks about anything undecided, then builds it, tests first.

Matt's architecture skill works the same way up to step 3, then discusses the new design with you before anything is built.

Your files stay unchanged until step 3. Skills never start by themselves. More: [the skills](docs/skills.md).

> Agents and skills use tokens from your own plan, and a full skill run on a large project can take a while. Start with one agent, or one area.

## Orca

[Orca](https://orca.dev) is a free, open-source desktop app for working with several coding agents at once. It runs the Claude Code, Codex
and other agents you already have, on your own accounts, so **every agent and skill above works in it**.

[![Orca: projects and agents on the left, a chat with an agent in the middle, its code changes on the right, and the phone app in front](docs/images/orca/orca.jpg)](docs/images/orca/orca.jpg)

### Why use it

In a plain terminal, two agents in the same project overwrite each other's files, and you have to remember which window is doing what.

| Without Orca | With Orca |
| --- | --- |
| One agent at a time per project, or they collide | Each task gets its own **worktree**: a separate copy of the project on its own branch |
| Checking every terminal to see who has finished | The sidebar shows who is working, who is done and who needs you |
| Reading changes in another tool, then describing what to fix | Read the changes in Orca and write notes on the exact lines; the agent gets them |
| Switching to GitHub to commit and open a pull request | Commit, push and open the pull request from the same window |
| Waiting at your desk | Get a notification on your phone and answer from there |

**You may not need it** if you run one agent at a time on small changes. Claude Code or Codex in a terminal is enough for that.

### Install Orca

[**Download it from orca.dev**](https://orca.dev/download) for macOS, Windows or Linux, or use a package manager:

```bash
brew install --cask stablyai/orca/orca   # macOS; use the full name, plain "orca" is another program
yay -S stably-orca-bin                   # Arch Linux
```

Claude Code or Codex must be installed too: Orca starts them, it does not replace them.

### Your first task in Orca

1. **Add your project.** Press **Add Repo** in the sidebar and choose its folder.
2. **Create a worktree.** Press **+** next to the project, type a name such as `fix-login`, choose an agent, and create it.
3. **Tell the agent what to do**, the same way as in a terminal: `Use the implementation-engineer agent to fix the login error.` Commands such as `/improve-codebase-testing` work too.
4. **Start another.** Repeat steps 2 and 3 for the next task, or give the same task to Claude Code and Codex and keep the better result.
5. **Review.** When an agent is done, open its changes, write notes on the lines you want different, and send them back to it.
6. **Finish.** Commit, push and open the pull request from Orca. Then delete the worktree; your main copy was never touched.

| Step 2: create a worktree and choose the agent | Step 5: a note on a line, sent to the agent |
| --- | --- |
| [![The Create worktree window with project, name and agent](docs/images/orca/create-worktree.jpg)](docs/images/orca/create-worktree.jpg) | [![A note on line 27 of a change, and the agent working on it](docs/images/orca/review-notes.jpg)](docs/images/orca/review-notes.jpg) |

**The five agents as a team:** turn on **Claude Agent Teams** in Settings → Agents, then choose it in step 2. The agents talk to each other,
each in its own pane ([example prompt](docs/agents.md#as-a-team-that-talks-to-each-other-experimental)).

Several agents at once also use up your plan several times faster. Orca shows your remaining limits at the bottom of the window.
More in [Orca's own guide](https://orca.dev/docs/first-session).

### Add your Taiga boards

If your team plans in [Taiga](https://taiga.io), my plugin [orca-taiga](https://github.com/bogdancstrike/orca-taiga) puts its boards in Orca's sidebar.
Press **Start work** on a story: it creates the worktree and gives the agent the description and acceptance criteria. When the agent finishes,
the pull request opens and Taiga is updated. It is an unofficial community plugin.

[![A Taiga Kanban board in Orca, with a card being dragged to another column](docs/images/orca-taiga.png)](docs/images/orca-taiga.png)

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
The other collections belong to their authors and are linked, not copied.
The three [Orca screenshots](docs/images/orca) come from [stablyai/orca](https://github.com/stablyai/orca), © Lovecast Inc., [MIT](docs/images/orca/LICENSE). This repository is [MIT licensed](LICENSE).
