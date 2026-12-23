---
name: improve-codebase-performance
description: "Find what is slow and what never ends: measures hot paths, reads query plans and indexes, hunts infinite loops and leaks, shows it all in a visual HTML report, then fixes the one you pick with a benchmark."
argument-hint: "[operation, screen or endpoint to focus on]"
disable-model-invocation: true
---

# Improve Codebase Performance

Find work the code does that nobody needs: repeated, unindexed, blocking or never-ending. **Measure first.** Intuition about slowness is usually wrong, so every finding starts from a **baseline** and states what the fix should make of it.

This skill is about today's load. What breaks when users, data or servers multiply belongs to `/improve-codebase-scalability`; note such leads and point there.

Call the Skill tool with "mattpocock-skills:codebase-design" first and use its vocabulary when describing fixes.

`<shared>` is `~/.claude/shared/improve-codebase`. `<tmp>` is a new folder `performance-<timestamp>` under `$TMPDIR` (or the OS temp directory). Benchmarks, profiles, scratch databases and the report go there.

**Only touch local or disposable systems.** Database work runs against a local or test database, or a scratch one built from the project's migrations and filled with generated rows. If the only one reachable is shared or production, stay with reading code and schema, and say so.

## 1. Name what must be fast

Read the README, `GLOSSARY.md`, ADRs, existing benchmarks and performance notes. Then list 4 to 8 **operations** somebody waits for or that run constantly: start-up, opening the main screen, search, save, the busiest endpoints, scheduled jobs, the build if developers complain about it. Give each a realistic size of data and a target, from the project if it has one, otherwise 100 ms for direct interaction, 1 s for a page or a request a person waits for.

If the user named one, take it. `node <shared>/hotspots.mjs` shows what keeps being repaired.

## 2. Take the baseline

Time each operation on a production build with realistic data. Generate data if there is none, and state how much. Warm up, run at least 10 times, record median and p95, and note the machine. Use the project's own benchmarks where they exist.

Then profile the slow ones to see **where** the time goes: CPU, waiting on the database, network, disk, locks, rendering. Count too, since counts are steadier than times: queries per request, rows read against rows returned, renders per keystroke, bytes sent, allocations.

Done when every listed operation has a number, or a written reason why it could not be measured.

## 3. Hunt

Follow the profile first, then sweep the code for what a profile misses: rare paths, and code that is fine until the data grows. Read the references that apply:

- [references/LOOPS-AND-MEMORY.md](references/LOOPS-AND-MEMORY.md): always. Code that never ends, repeated work, blocking, leaks.
- [references/DATABASE.md](references/DATABASE.md): when the project has any database, including SQLite and document stores. Queries, plans, indexes, transactions.
- [references/FRONTEND.md](references/FRONTEND.md): when it draws a UI.

On a large repo, give each reference to its own sub-agent, along with the list of operations, and ask for `file:line` evidence.

## 4. Prove it

Check each lead yourself and give it a grade:

- `Measured`: you timed or counted it here.
- `Plan`: the database's own query plan shows it.
- `Reproduced`: you made the hang, leak or repeat happen, with a timeout.
- `Derived`: reasoned from the code, with the arithmetic shown. It can be `Strong` only when it cannot be run and the reasoning leaves no gap.

Then try the fix in a scratch copy or on the scratch database and measure again. A predicted gain is a guess until then. Drop findings that save less than a person or a bill would notice: if the operation takes 2 s and this part takes 5 ms, it goes to "Considered and dropped".

Aim for 5 to 8, ranked by time saved times how often it runs. Anything that can hang or grow without end comes first.

## 5. Report

Read `<shared>/REPORT.md` now and follow it. For this skill:

- **Title of the report**: "Where <repo> spends its time".
- **Facts**: the slowest operations with median and p95, plus the most telling count.
- **Evidence grade**: as in step 4.
- **Visual**: bars for before and after with real units; the query plan before and after, with the costly line marked; a timeline for waterfalls and for loops that feed themselves; a chart of memory over time for leaks.
- **Sections**: *What is slow* (operation, data size, baseline), *Why* (cause, with `file:line`), *The fix* (a few lines of code or SQL, and which module hides it from callers), *Gain and price* (measured after the trial, and what it costs: write speed, memory, staleness, complexity), *How to keep it fast* (a check that fails when it returns, preferably on a count such as "one query" and not on a time).
- Include one table of **all operations measured**, also the fast ones, in "Checked and sound".

## 6. Build the pick

1. Call the Skill tool with "mattpocock-skills:grilling" where the fix has a price: how stale may a cache be, how long may a migration lock a table.
2. Write the guard first and see it **red**: the count, the bounded time, the loop that ends. Then fix it, following "mattpocock-skills:tdd".
3. Prefer doing less work over caching it, and caching over adding hardware or threads. A cache needs an answer to "when is it wrong?".
4. Repeat the baseline the same way and report both numbers, including when the gain is smaller than promised. Run the full tests. Commit only as the user or the project's instructions say.
