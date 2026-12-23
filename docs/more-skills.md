# More skills

Other collections I use. None is required, and none is copied here: each command installs from its author.
Skills and plugins can run commands on your computer, so look at a repository before you install from it.

[Matt Pocock's skills and ECC](../README.md#install) are in the main README.

## Plugins for Claude Code

| Collection | What it adds | Install |
| --- | --- | --- |
| [diagram-design](https://github.com/cathrynlavery/diagram-design) | Architecture, flow, data and many other diagrams as HTML | `claude plugin marketplace add cathrynlavery/diagram-design`<br>`claude plugin install diagram-design@diagram-design` |
| [hyperframes](https://github.com/heygen-com/hyperframes) | Making and editing videos from HTML | `claude plugin marketplace add heygen-com/hyperframes`<br>`claude plugin install hyperframes@hyperframes` |

Both projects also support Codex; their READMEs say how.

## Single skills, for Claude Code and Codex

These use the [`skills`](https://github.com/vercel-labs/skills) installer, which needs only Node.js. `-g` installs for all your projects.
Use `-a claude-code` or `-a codex` for only one of the two.

```bash
# Orca: control worktrees, terminals and other agents from a session
npx skills@latest add stablyai/orca -g -a claude-code -a codex -s orca-cli -s orchestration -s orca-computer-use

# Superpowers: brainstorming, plans, debugging
npx skills@latest add obra/superpowers -g -a claude-code -a codex -s brainstorming -s writing-plans -s executing-plans -s systematic-debugging

# Python, PostgreSQL and architecture
npx skills@latest add wshobson/agents -g -a claude-code -a codex -s python-testing-patterns -s python-performance-optimization -s postgresql-table-design -s architecture-patterns -s architecture-decision-records

# Front-end design and writing documents together
npx skills@latest add anthropics/skills -g -a claude-code -a codex -s frontend-design -s doc-coauthoring
npx skills@latest add nextlevelbuilder/ui-ux-pro-max-skill -g -a claude-code -a codex -s ui-ux-pro-max
npx skills@latest add ant-design/antd-skill -g -a claude-code -a codex -s ant-design

# Three.js games
npx skills@latest add majidmanzarpour/threejs-game-skills -g -a claude-code -a codex -s '*'
```

| To | Run |
| --- | --- |
| See what a repository offers | `npx skills@latest add <owner/repo> --list` |
| See what is installed | `npx skills@latest list -g` |
| Update | `npx skills@latest update -g` |
| Remove one | `npx skills@latest remove <name> -g` |

Every installed skill adds its description to each session, so install what you use and remove the rest.
