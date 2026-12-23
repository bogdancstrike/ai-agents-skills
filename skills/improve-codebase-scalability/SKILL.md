---
name: improve-codebase-scalability
description: "Find what breaks first when users, data or servers multiply: in-memory queues and state, unbounded work, single points of contention. Proves the limit, shows a path past it in a visual HTML report, then builds the step you pick."
argument-hint: "[area, or a target such as '10x users']"
disable-model-invocation: true
---

# Improve Codebase Scalability

Find the **first wall**: along each way this system can grow, the part that gives out first, the load at which it does, and what the user sees then. Fixing a later wall changes nothing until the first is gone.

`/improve-codebase-performance` asks what is slow today. This skill asks what stops working at 10×, and whether a second copy of the program would still be correct.

**Scale only what will grow.** Each queue, cache and server added is something to run, watch and be woken by. The best recommendation is usually the smallest change that moves the wall beyond the next foreseeable load, with the larger step written down beside the signal that will call for it.

Call the Skill tool with "mattpocock-skills:codebase-design" first and use its vocabulary (**module**, **interface**, **seam**, **adapter**). In-memory today and Redis tomorrow is two adapters at one seam.

`<shared>` is `~/.claude/shared/improve-codebase`. `<tmp>` is a new folder `scalability-<timestamp>` under `$TMPDIR` (or the OS temp directory). Load scripts, scratch data and the report go there.

## 1. Know the growth

Read the README, `GLOSSARY.md`, ADRs and deployment files. Establish:

- **The kind of program**, which decides what growth means. A hosted service grows in users, requests, tenants, data and instances. A desktop app, tool or library runs once per person, and grows in the size of a document, number of files, history and plugins; leave servers out of its report.
- **The load axes**: three to five, each with today's value and a realistic next value. Take them from the user, monitoring or the docs; otherwise assume 10× and say that you assumed it.
- **How it runs**: processes, instances, workers, database, queues, and their configured limits (pool sizes, timeouts, memory, plan quotas).

Draw the path of the two or three busiest operations from entry to storage. Mark on it everything that is **shared** and everything that is **remembered**.

## 2. Look for walls

Read [references/WALLS.md](references/WALLS.md) now and hold each of its sections against the paths you drew and against the background work. On a large repo, split it between sub-agents: one on state and queues, one on data, one on what happens when things fail.

For every piece of mutable state that lives in the process, answer four questions in a table; the table goes in the report:

| State | Lost on restart? | Wrong with two instances? | What limits its size? |
|---|---|---|---|

Done when every such piece of state has a row, and every hop on every path has an answer to "what happens when this is 10× busier, and when it is down?".

## 3. Find the first wall

For each lead, estimate its **ceiling** with arithmetic a reader can redo: a pool of 10 connections, each held for 50 ms, gives 200 requests a second. Rank walls by the load at which they are hit, per axis.

Then test the important ones on a local or disposable setup, never on a shared one:

- **Second instance**: start two copies against the same storage and repeat the operation on both. Duplicated jobs, lost sessions and missed messages show up at once.
- **Ramp**: raise the load in steps (k6, autocannon, or a short script) until response time bends or errors begin. Record throughput and p95 at each step and the resource that ran out.
- **Growth**: generate 1×, 10× and 100× the data and time the same operation. Flat, straight or curved?
- **Restart**: kill the process with work in progress and see what is gone.
- **Slow neighbour**: delay a dependency by 5 s and watch whether unrelated work stops too.

Grade each: `Demonstrated` (you hit it), `Calculated` (from configured limits), or `Read` (seen in the code only). A laptop's ceiling is not the server's: report the shape and the limiting resource, and treat absolute numbers as rough.

## 4. Choose what to recommend

Keep a finding only if you can name its axis, its ceiling, what the user sees when it is reached, and why that load is plausible. Correctness at two instances and work lost on restart count at any load, if the program is deployed that way or is about to be.

For each, give a short **ladder**, and recommend one rung:

1. **Now**: the smallest change in the present design, such as a limit, an index, a batch, an idempotency key, or a table used as a queue.
2. **Next**: the move that allows more instances or an order of magnitude, with the measurable signal that calls for it ("queue older than 30 s at peak").
3. **Later**: one line, only if it affects today's choice.

Aim for 4 to 8. If the design already carries the next load, say so plainly; that is a valuable report.

## 5. Report

Read `<shared>/REPORT.md` now and follow it. For this skill:

- **Title of the report**: "What <repo> hits first as it grows".
- **Facts**: per axis, today's load, the first wall and its ceiling.
- **Opening visual**, above the table of findings: the system as it runs now, with walls marked in the order they are hit.
- **Evidence grade**: as in step 3.
- **Visual**: a chart of load against response time with the ceiling as a dashed line; before and after flows as Mermaid diagrams; a timeline of two instances doing the same job twice.
- **Sections**: *The wall* (axis, ceiling with arithmetic, what users see), *Why* (with `file:line`), *The way past it* (the ladder, the recommended rung in detail: the seam, its interface and its adapters), *What it costs* (new things to operate, consistency given up, migration), *How to prove it* (a test with two instances, a restart or a full queue, and the metric to watch).
- After the findings, the table of in-process state.

## 6. Build the pick

1. Call the Skill tool with "mattpocock-skills:grilling" on the questions only the owner can answer: may a job run twice, may it be lost, must order hold, how stale may a reading be, what is refused when full?
2. Record the outcome as an ADR when it brings in new infrastructure or gives up a guarantee.
3. Put the seam in first, with the present behaviour as its first adapter and all tests green. Then add the second adapter, following "mattpocock-skills:tdd", with the failure as the first **red** test: two workers and one job, a restart in the middle, a full queue. Run the same tests against both adapters.
4. Migrate so that old and new versions can run together during a deploy.
5. Repeat the ramp or the two-instance run and report where the wall is now, and which one comes next. Commit only as the user or the project's instructions say.
