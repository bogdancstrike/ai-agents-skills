---
name: improve-codebase-ui-ux
description: "Find where the interface gets in people's way: walks the real app's main journeys, shows the friction on real screenshots beside mocks of the fix in a visual HTML report, then builds the one you pick."
argument-hint: "[screen, journey or theme to focus on]"
disable-model-invocation: true
---

# Improve Codebase UI/UX

Find **friction** in what the app already does: the moments where somebody waits, guesses, repeats, loses their place or gives up. The evidence is the running app, used the way its users use it. Its sibling `improve-codebase-features` asks what is missing; this one makes what exists feel right.

`<shared>` is `~/.claude/shared/improve-codebase`, `<features>` is `~/.claude/skills/improve-codebase-features`. `<tmp>` is a new folder `ui-ux-<timestamp>` under `$TMPDIR` (or the OS temp directory). Everything you generate goes there.

## 1. Learn who uses it and what is decided

Read the README, `GLOSSARY.md`, design docs, ADRs, UX audits, the task tracker and saved memory. Note the users, their devices, the design system (tokens, shared controls, copy style) and choices the owner has already made: those are settled. `node <shared>/hotspots.mjs` shows which screens keep being repaired, a good sign of friction that was patched and never solved.

Write down 3 to 6 **journeys**, each a goal with a start and an end ("find last week's note and send it as a PDF"). Include the first run and one journey that goes wrong. If the user named an area, stay in it.

## 2. Walk the journeys

Run the app with test data: screenshots end up in the report. Drive it with what the project has (its end-to-end or screenshot scripts, a run skill), otherwise with a browser tool. For a desktop or mobile app, use its own driver. Use realistic amounts of data, since a list that works with 3 items can fail with 300.

Walk each journey **twice**, first with the pointer and then with only the keyboard, and save a screenshot at every step to `<tmp>/shots/`. Record for each step: the actions it took, what the person had to know or remember, how the app answered, and how long that took.

Then push on it, reading [references/LENSES.md](references/LENSES.md) now for what to look for. Cover each size and theme the app supports, empty and overfull states, long names, slow and failing requests, double clicks, Back, refresh, and undo.

Done when every journey has been walked both ways, and every lens has been applied to every screen on the way.

## 3. Find the cause

For each friction, open the code and find why it happens. Several symptoms often share one cause: five dialogs that handle Esc differently are one missing shared dialog. Report the cause once, with its symptoms.

Keep a finding only when it passes all of these:

1. **Seen.** You reproduced it, and have the screenshot, recording or measurement.
2. **Felt.** You can say who meets it, how often, and what it costs: extra steps, lost work, a wrong guess, a wait. Taste alone does not qualify.
3. **Open.** It is not planned, and not a decision the owner made on purpose.
4. **Consistent.** The fix uses the app's own controls, tokens and patterns, or improves the shared one for every screen.

Aim for 5 to 8, ranked by frequency times cost. A small fix on a daily path outranks a redesign of a rare one.

## 4. Report

Read `<shared>/REPORT.md` now and follow it. For this skill:

- **Title of the report**: "Where <app> gets in the way".
- **Facts**: journeys walked, and the most telling counts (steps, seconds, keyboard dead ends).
- **Evidence grade**: `Reproduced` or `Measured`.
- **Visual**: today's real screenshot with numbered pins beside a mock of the fix. For behaviour over time (a jump, a lost click) use a timeline, or a strip of screenshots.
- **Sections**: *What happens today* (steps to reproduce, with counts), *Why* (cause, with `file:line`), *What changes* (what the person sees and does, every state: loading, empty, error, keyboard, small screen), *How to check it* (behaviours a test can drive, and what needs an eye).

**Mocks must look like the app.** For a web UI, follow sections 1 and 3 of `<features>/references/REPORT.md` to capture its styling with `<features>/scripts/harvest-ui.mjs` and to write `<template data-mock>` blocks, then build with `--ui <tmp>/ui`. When the styling cannot be captured that way (a native window), apply the change to the live page through the driver's script or style injection, screenshot it, and use that picture as the "after".

Put mock and screenshot side by side before opening the report: fonts, colours, spacing and controls should match, and the change should be the only difference.

## 5. Build the pick

1. Call the Skill tool with "mattpocock-skills:grilling" to settle behaviour in the awkward states. If two directions are plausible, use "mattpocock-skills:prototype" and let the user try both.
2. Call the Skill tool with "mattpocock-skills:tdd". Put the logic behind an interface tests can drive without the screen, and fix the shared control when the cause is shared.
3. Walk the same journey again, pointer and keyboard, at each supported size and theme. Compare the counts with the report's and show before and after.
4. Commit only as the user or the project's instructions say, and update the project's own screenshots if it keeps them.
