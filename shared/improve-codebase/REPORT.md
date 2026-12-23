# The report

Shared by the `improve-codebase-testing`, `-ui-ux`, `-performance`, `-docs` and `-scalability` skills. The skill that sent you here says which sections and visuals its findings carry; this file says how to write, build and open the page.

`<shared>` is `~/.claude/shared/improve-codebase`. `<tmp>` is this run's folder.

## 1. Write the draft

Copy `<shared>/report-template.html` to `<tmp>/draft.html` and fill it in. Keep its styles, scripts and the `<!--UI_KIT-->` marker. Escape `<`, `>` and `&` in quoted code.

- **Title of a finding**: the consequence, in words the project's users or developers would use. "Two people saving at once lose the first save", not "Missing optimistic locking".
- **Lead**: two to four sentences someone who has never opened the code can follow. Who meets it, when, what happens.
- **Strength**: `Strong` (do it), `Worth exploring` (depends on a choice that is the user's), `Speculative` (plausible, evidence thin).
- **Evidence grade**: the skill defines its own; use its exact words.
- **Size**: `S` hours, `M` a day or two, `L` more; a person's working time.
- **Citations**: `<code>path/from/root.ts:42</code>`. The build checks that each one exists. Name a file that does not exist yet without a line number.
- **Numbers**: say how each was obtained. An estimate is labelled as one, with its arithmetic.
- **Checked and sound**: what you examined that held up. It tells the reader what the silence means.
- **Not checked**: what you could not run or reach, and why. Delete the section only if it is truly empty.

Write plain, complete sentences and use the project's `GLOSSARY.md` words. Leave credentials, personal data and customer records out of every quote and screenshot.

## 2. Draw the visual

Each finding has one `<figure class="visual">` that would convince a reader who skipped the prose. Choose the form that fits the finding; if a diagram needs a paragraph to explain it, redraw it.

| To show | Use |
|---|---|
| Before and after | `<div class="sides">` with two children, each starting with `<div class="side-title">` |
| Measured amounts | `<div class="bars">` holding `<div class="bad"><span>Today</span><i style="--v:100"></i><b>840 ms</b></div>` and so on; `--v` is the percentage of the longest |
| Events in order, races, failures | `<ol class="timeline">` holding `<li class="bad"><span>12 ms</span><span>What happens</span></li>` |
| Code or prose that changes | `<pre class="diff">` holding `<span class="del">…</span><span class="ins">…</span>`, with no line breaks between the spans |
| A real screen | `<div class="shot"><img src="shots/x.png" alt="…"><span class="pin" style="left:42%;top:18%">1</span></div>`, then a numbered list explaining the pins. Paths are relative to the draft |
| A proposed screen | `<template data-mock>`, needs `--ui`; the UI/UX skill explains it |
| Growth towards a limit | `<svg class="chart" viewBox="0 0 760 260">` with `.axis`, `.now`, `.then` and `.limit` lines, the axes labelled with units |
| Calls, dependencies, flows | `<pre class="mermaid">` |
| Terminal output, a query plan | `<pre>`, trimmed to the lines that matter |

Colour never carries meaning alone: label the bad and good sides in words.

## 3. Build, look, open

From the repo root:

```bash
node <shared>/build-report.mjs <tmp>/draft.html <tmp>/report.html
```

It inlines images, checks citations, links, leftover placeholders, diagrams and layout, saves a picture of each finding in `<tmp>/check/`, and **opens the report in the browser** when everything passes. Use `--no-open` until you have looked at the pictures: read each one as the user will, and fix text that is cut off, pins that miss their target and visuals that prove nothing. Then run it once more without the flag.

The report is done when the build says `checks passed` and `opening it in the browser`. If no browser can be opened (a remote machine), say so and give the path.

## 4. Hand over

In the terminal: the absolute path of the report, one line per finding, your top pick and why. Then ask which one to do. The repo stays unchanged until the user answers.

If they turn a finding down for a lasting reason, offer to record it as an ADR in `docs/adr/`, so later runs leave it alone.
