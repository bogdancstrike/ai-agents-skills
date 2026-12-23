---
name: improve-codebase-testing
description: "Find the bugs your tests would let through: breaks the code on purpose in a scratch copy, shows which breaks no test notices in a visual HTML report, then writes the tests you pick."
argument-hint: "[area or module to focus on]"
disable-model-invocation: true
---

# Improve Codebase Testing

Find where a bug could ship with every test green. The proof is a **surviving mutant**: a small, realistic break in the code that the test suite does not notice. Coverage says a line ran; a killed mutant says somebody checked the result.

Call the Skill tool with "mattpocock-skills:codebase-design" and "mattpocock-skills:tdd" first. Use their vocabulary (**module**, **interface**, **seam**, **adapter**, **depth**, **locality**) and their idea of a good test: behaviour, through the interface, against an independent expected value.

`<shared>` is `~/.claude/shared/improve-codebase`. `<tmp>` is a new folder `testing-<timestamp>` under `$TMPDIR` (or the OS temp directory). Everything you generate goes there.

## 1. Learn how this project tests

Read `GLOSSARY.md`, the testing docs, CI configuration and any ADR about testing. Then:

- Run the whole suite as CI does. Record count, time, failures and skips. Run it a second time, in random order if the runner can: a different result is a **flaky** test, and already a finding.
- Name the seams tests use today, and what each kind of test (unit, integration, end-to-end) is trusted to catch.
- List what CI never runs.

Done when you can state, with numbers, what a green run proves. If the suite cannot run here, find out why; that may be the top finding.

## 2. Choose where a bug would hurt

If the user named an area, take it. Otherwise combine:

- **Where bugs have been**: `node <shared>/hotspots.mjs`. Read the diffs of the repair commits: did each bring a test that fails without the repair? Bugs that came back point to a missing seam.
- **What a mistake costs**: lost or corrupted data, money, permissions, migrations, anything irreversible.
- **Where logic is dense**: parsers, state machines, date and money arithmetic, merging, concurrency.

Pick 5 to 10 behaviours and write each as a sentence a user would recognise ("a failed save keeps the old note").

## 3. Break it and see

Work in a scratch copy, so the user's files stay untouched: `git worktree add --detach <tmp>/probe`, bring over uncommitted changes if they matter, and link or install dependencies. Confirm the suite is green there first; otherwise a "killed" mutant means nothing.

For each behaviour, plant two to four mutants, **one at a time**, each a mistake a competent person could make:

- a condition flipped, a boundary off by one, an `await` or a lock removed
- an error swallowed, a rollback or cleanup skipped, a permission check dropped
- two steps reordered, a stale value reused, a default changed, one field left out of a save

Run the tests that should notice, then the whole suite for each survivor. Undo the mutant before planting the next. Discard equivalent mutants, the ones that change no behaviour anybody can observe.

While there, note what weakens the tests that do exist:

- **Tautological**: the expected value is computed the way the code computes it, or a snapshot nobody reads.
- **Implementation-coupled**: mocks its own modules, asserts call counts, breaks on a harmless refactor.
- **Mock drift**: a fake that accepts what the real dependency refuses.
- **Only the happy path**: no failure, empty, concurrent, interrupted or repeated case.
- **Redundant or slow**: many tests that all die to the same mutant; seconds spent sleeping; an end-to-end test for logic a seam could check in milliseconds.

Done when every chosen behaviour has a verdict: killed (by which test) or survived. Then remove the worktree: `git worktree remove --force <tmp>/probe`.

## 4. Choose what to recommend

Keep a finding only if you ran it, or read the cited lines yourself, and you can name the test that closes it. Aim for 5 to 8. Favour, in order: costly behaviours with survivors, tests that mislead, flaky tests, then speed. Deleting or merging tests is a valid recommendation.

When a behaviour cannot be tested through any existing interface, the finding is the missing seam. Say where it should go, and point to `/mattpocock-skills:improve-codebase-architecture` if it needs a larger reshaping.

## 5. Report

Read `<shared>/REPORT.md` now and follow it. For this skill:

- **Title of the report**: "What the tests of <repo> would miss".
- **Facts**: tests, suite time, mutants planted and survived, flaky tests. The score covers the behaviours you chose, so say that beside it.
- **Evidence grade**: `Mutant survived`, `Ran it` (flaky, slow, broken), or `Read` (seen in the code only).
- **Visual**: the mutant as a diff beside the green test output for survivors; a timeline for races; bars for slow tests.
- **Sections**: *What could ship* (the bug as a user meets it), *Why nothing notices* (the closest tests and what they really check), *The test to write* (its name, seam, inputs and the literal expected result, in a few lines of the project's own test style), *What it will not catch*.
- **Checked and sound**: behaviours whose mutants were all killed, with the test that did it.

## 6. Build the pick

1. Call the Skill tool with "mattpocock-skills:grilling" to settle the seam and the cases.
2. Write one test at a time, following the project's helpers and naming. New tests for working code start green, so prove each one: plant the mutant, watch it go **red** for the right reason, remove the mutant, watch it go green.
3. If a test exposes a real bug, show it to the user, then repair it with "mattpocock-skills:tdd".
4. Run the full suite and compare its time with the baseline. Confirm with `git diff` that no mutant is left in the code. Commit only as the user or the project's instructions say.
