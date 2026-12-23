---
name: improve-codebase-features
description: "Use when you want ideas for what to build next: scans the codebase for gaps, weak spots and missing features, presents them as a visual HTML report with mocks in the app's own UI style, then designs and builds the one you pick, tests first."
argument-hint: "[area or theme to focus on]"
disable-model-invocation: true
---

# Improve Codebase Features

Find useful features the codebase is ready for: gaps to close, existing features to improve, new ones to add. Each recommendation is grounded in code you have read, has a sound design, and can be tested through its interface. The sibling of `improve-codebase-architecture`: that one asks how the code should be shaped, this one asks what it should do next.

Call the Skill tool with "mattpocock-skills:codebase-design" first and use its vocabulary (**module**, **interface**, **depth**, **seam**, **adapter**, **leverage**, **locality**) wherever you describe how a feature is built. Describe what the feature *does* in the words the app's users would use.

`<skill>` below is this skill's folder. `<tmp>` is a new folder for this run, `features-<timestamp>` under `$TMPDIR` (or the OS temp directory). Everything you generate goes there, never in the repo.

## 1. Learn what is already there

A recommendation for something that exists, is planned, or was turned down makes the whole report untrustworthy. Before looking for ideas, read:

- **What it is for**: README, `CLAUDE.md`, `GLOSSARY.md`, saved memory about the project. Note who uses it and any standing rules (content, licences, supported devices, things never to change).
- **What it does**: routes, screens, commands, endpoints, settings, scheduled jobs, permissions. Write a one-line-each inventory; step 3 checks against it.
- **What is planned or refused**: task trackers, bug ledgers, plans, `docs/adr/`, open issues, TODO comments.
- **Where work is happening**: `git log --oneline` over a good stretch. Recent hot spots show what the owner cares about.

If the user named an area, stay in it. Otherwise favour the main user journeys and the hot spots.

## 2. Look for gaps

Spawn sub-agents to walk the code: one for the user-facing side, one for the backend, data and tooling (a single one if the repo is small). Give each the inventory, the standing rules, and these questions. Ask for findings with `file:line` evidence, not feature ideas.

- **Data nobody sees**: what is stored, computed or sent but never shown or used?
- **Dead ends**: where does a journey stop short? Finished and nothing to do next, an error with no way back, an empty screen with no first step.
- **Missing halves**: create without edit, delete without undo, export without import, a setting on one screen but not its twin, a feature on one device but not another.
- **Half-built**: endpoints with no caller, flags never switched on, props always passed the same value.
- **Interruptions**: what is lost on refresh, lost connection, a closed tab, a second device?
- **Repeated effort**: what do users retype or redo every time? What do maintainers do by hand that a script or an admin screen should do?
- **One step away**: which existing module already does most of the work for something valuable?

## 3. Choose what to recommend

Turn findings into candidates, then keep only those that pass every check:

1. **Evidence.** You opened the cited lines yourself and they say what the finding claims.
2. **Absent.** You searched for it under several names, in the code and in the inventory, and it is not there, planned or refused. If it is planned, recommend it only if you add something the plan lacks, and say so.
3. **Wanted.** You can name who uses it, at what moment, and what they do today instead.
4. **Allowed.** It respects the standing rules from step 1.
5. **Well-shaped.** Its logic fits behind one small interface that tests can drive without the UI, the network or the clock. If it only works by touching many callers, look for the seam that fixes that, or drop it.

Aim for 5 to 8, mixing sizes and kinds (`Gap`, `Improvement`, `New`). Report fewer if fewer pass; never pad. Keep the ideas you dropped and the reason, for the report's last section.

## 4. Build and open the report

Read [references/REPORT.md](references/REPORT.md) now. It covers what each feature section contains, how to capture the app's real styling, how to draw the mocks, and the check to run before showing anything.

Open the finished file (`xdg-open`, `open` or `start`) and give the user its absolute path. In the terminal, list each feature with one line on what it does and name your top pick. Then ask: "Which of these would you like to build?"

Change nothing in the repo before the user picks.

## 5. Design and build the pick

1. Call the Skill tool with "mattpocock-skills:grilling" to settle the open decisions: scope, edge cases, what happens on failure, what is left out.
2. Agree the module's interface and where its seam goes. When more than one shape is plausible, use the design-it-twice pattern from "mattpocock-skills:codebase-design".
3. Call the Skill tool with "mattpocock-skills:tdd" and build in thin vertical slices, starting from the test plan in the report. Follow the repo's own conventions for files, naming, copy and styling, and reuse its existing modules.
4. Run the project's tests and build. For UI, open the feature in the running app at each size the app supports and compare it with the mock.
5. Commit and push only as the user or the project's instructions say.

If the user turns a feature down for a lasting reason, offer to record it as an ADR so later runs don't suggest it again. If the feature introduces a new domain term, use "mattpocock-skills:domain-modeling" to add it to `GLOSSARY.md`.
