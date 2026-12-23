# The improve-codebase skills

Six skills for Claude Code and Codex that examine a codebase from one angle each, show what they found as an HTML page in your browser, and then build the improvement you pick.

They follow the approach of [`improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md) from [Matt Pocock's skills](https://github.com/mattpocock/skills), and they use several of his skills while they work.

| Command | The question it answers |
|---|---|
| `/improve-codebase-features` | What is worth building next? Shows ideas as mocks in your app's own style. |
| `/improve-codebase-testing` | Which bugs would ship with every test green? Breaks the code on purpose in a scratch copy and shows which breaks no test notices. |
| `/improve-codebase-ui-ux` | Where does the interface get in people's way? Walks the running app and marks the friction on real screenshots, beside a mock of the fix. |
| `/improve-codebase-performance` | What is slow, and what never ends? Measures operations, reads database query plans and indexes, looks for infinite loops and memory leaks. |
| `/improve-codebase-docs` | What do the docs say that is no longer true? Checks their claims against the code and by following them. |
| `/improve-codebase-scalability` | What breaks first as users, data or servers grow? Looks at in-memory queues and state, unbounded work and shared bottlenecks, and suggests the smallest step past each limit. |

### Together with `improve-codebase-architecture`

Matt's own skill is the seventh of the set, and worth using with the other six. It looks for code whose structure makes it hard to understand, change and test,
starting with the parts that change most. It shows each candidate with a before and after diagram, then works out the design of the one you pick with you.

- **Claude Code:** `/mattpocock-skills:improve-codebase-architecture`
- **Codex:** `$mattpocock-skills:improve-codebase-architecture`

It is installed with his skills, not with this repository. The testing skill points to it when a behaviour cannot be tested without reshaping the code.

## Install

1. Install [Matt Pocock's skills](../README.md#step-3-install-matt-pococks-skills) **as the plugin**, not with `npx skills add`: these skills call his by their plugin names, such as `mattpocock-skills:grilling`.
2. Install [this repository](../README.md#step-2-install-the-agents-and-skills). It copies the skills and the `shared` folder with the report template and scripts they use.

### Optional: Playwright

The skills use [Playwright](https://playwright.dev) to take screenshots and to check the report before you see it. If your project does not have it:

```bash
npm install -g playwright
npx playwright install chromium
```

Without it you still get a report, but its layout is not checked automatically. The features and UI/UX skills look for Playwright in the project itself. To let them use the global one, start your agent with `NODE_PATH="$(npm root -g)" claude`, or `codex` (macOS and Linux).

## Use

Open Claude Code in a project and type a command, alone or with an area to focus on. In Codex, write `$` instead of `/`.

```
/improve-codebase-performance
/improve-codebase-performance the search endpoint
/improve-codebase-scalability 10x users
```

Then:

1. It studies the project: its documents, its history, and where bugs keep coming back.
2. It looks for problems and checks each one, by running it where possible.
3. It opens an HTML report with the findings ranked, the evidence for each, and a suggested place to start.
4. You pick one. It asks you about the open decisions, then builds it, tests first.

## Good to know

- **They start only when you type their name.** Your agent does not run them on its own.
- **Your files stay unchanged until you pick a finding.** Reports and experiments go to a temporary folder. The testing skill adds a temporary Git worktree and removes it afterwards.
- **They run your project**: its tests, the app, benchmarks, and the commands in its docs. The skills tell the agent to use only local or test databases and to leave out commands that publish, deploy or cost money. Those are instructions, not a technical lock, so keep production credentials out of the session.
- **A full run can take a while and use many tokens**, especially on a large repo. Naming an area makes it shorter.
- **Reports quote your code and may contain screenshots.** Look through one before sharing it.
- Diagrams in reports are drawn by a library loaded from the internet, so they need a connection.

## Uninstall

Delete the six `improve-codebase-*` folders in `~/.claude/skills/` and the folder `~/.claude/shared/improve-codebase/`. For Codex, the same folders under `~/.agents/`.

## Credits

The process, the design vocabulary and the interview step come from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT licence). His skills are not included here.
