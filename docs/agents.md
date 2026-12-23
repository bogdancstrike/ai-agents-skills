# The agent team

Five agents for Claude Code and Codex, plus the [engineering principles](../principles/AGENTS.md) they share.

| Agent | Use it for | Reasoning |
| --- | --- | --- |
| `software-architect` | Design, technology choices, ADRs, splitting work into tasks. Writes documents, not production code. | High |
| `implementation-engineer` | Features, fixes, refactoring, unit tests | Medium |
| `qa-engineer` | Integration, end-to-end, security, performance and chaos tests; release readiness | Medium |
| `code-reviewer` | Independent review before merging. Its editing tools are blocked. | High |
| `devops-engineer` | Docker, Kubernetes, CI/CD, observability, deployment, runbooks | Medium |

In Claude Code all five use Claude Opus 5.6 (`claude-opus-5-6`), so your account needs access to it. To use another model,
change the `model:` line at the top of each file, for example to `model: inherit` to use the model of your session.

## Install

See the [main README](../README.md#step-2-install-the-agents-and-skills). To share them with one team or project only, copy `agents/` to `.claude/agents` in that
project, and both files in `principles/` to its main folder. `CLAUDE.md` loads `AGENTS.md`, so Claude Code and Codex follow the same rules.

## In Codex

The installer turns each file into a Codex agent. Three things differ:

- **Model:** they use the model of your Codex session, since the one named here is Claude's. To choose another, add a `model = "…"` line to the file in `~/.codex/agents`.
  Installing again replaces that file, after saving yours.
- **Reviewer:** `code-reviewer` is told not to edit files. In Claude Code its editing tools are also blocked.
- **Teams:** the section on agent teams below is for Claude Code. In Codex, ask for several agents in one message.

## Use

### One agent

Ask for it by name:

```text
Use the software-architect agent to plan a login with two-factor authentication.
Use the implementation-engineer agent to fix the failing test in the payments module.
Use the qa-engineer agent to test the checkout flow and tell me if it is ready to release.
Use the code-reviewer agent on my last commit.
Use the devops-engineer agent to write a Dockerfile for this project.
```

Claude can also choose one by itself when a task fits. To run a whole Claude Code session as one of them: `claude --agent code-reviewer`

### One after another

```text
Have software-architect plan [feature] and show me the plan. After I approve it, have implementation-engineer build it,
then code-reviewer and qa-engineer check it in parallel, and implementation-engineer fix what they find.
```

### As a team that talks to each other (experimental)

Agent teams are off by default in Claude Code. Turn them on in `~/.claude/settings.json`; if the file has settings already, add only the `env` part:

```json
{
  "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" }
}
```

Start a new session and say:

```text
Create a team with the software-architect, implementation-engineer, qa-engineer and code-reviewer agent types.
Build [feature]. Show me the architect's plan before anyone writes code.
```

**In Orca** you don't need that setting. Turn on **Claude Agent Teams** in Settings → Agents, then choose it when you start an agent. Each teammate gets its own pane (macOS and Linux).

## Tips

- Every agent uses its own tokens. For a small fix, `implementation-engineer` and `code-reviewer` are enough.
- When teammates run in separate panes, Claude Code ignores the reasoning level (`effort:`) in the agent files.
- The principles apply to every session, not only to these agents. The one you may want to change is the 200-line limit per file.
- To change an agent, edit its file in `agents/` and install again. To remove it, delete the installed file.
