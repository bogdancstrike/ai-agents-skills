---
name: improve-codebase-docs
description: "Find what the docs say that is no longer true, and what they never say: tests their claims against the code and by running them, shows the drift in a visual HTML report, then fixes the one you pick."
argument-hint: "[document or topic to focus on]"
disable-model-invocation: true
---

# Improve Codebase Docs

Treat every document as a list of **claims**, and put them on trial. A wrong document is worse than none, because somebody trusts it. The commonest illness is **drift**: the code moved and the sentence stayed.

`<skill>` is this skill's folder, `<shared>` is `~/.claude/shared/improve-codebase`. `<tmp>` is a new folder `docs-<timestamp>` under `$TMPDIR` (or the OS temp directory). Everything you generate goes there.

## 1. Map the documents and their readers

Find everything that explains the project: README, `docs/`, ADRs, `GLOSSARY.md`, `CONTRIBUTING`, `AGENTS.md` and `CLAUDE.md`, API descriptions, `--help` and in-app help, example configuration, comments on public interfaces, changelog.

For each, write who reads it, at what moment, and what they need to be able to do afterwards. The usual readers: someone deciding whether to use it, someone installing it, a user stuck on a task, a new contributor, someone on call, a coding agent. A reader with no document is a gap; a document with no reader is a candidate for deletion.

History is allowed to be old: changelogs, ADRs, finished plans and migration notes describe their day. Judge them only on whether a reader could mistake them for the present.

## 2. Put the claims on trial

Rank documents by how much harm a wrong sentence does: installing, deleting, security, deploying and agent instructions first. Then try the claims in three ways:

**By machine.** `node <skill>/scripts/check-docs.mjs` lists dead relative links and anchors, paths that do not exist and scripts nobody defined. These are leads: a path may be an example.

**By doing.** Follow the README's install and first-use steps literally, in a fresh clone in `<tmp>` with a clean environment (a container when possible). Do only what is written; each time you need something that is not, write it down. Run the code samples. Read a command before running it, and leave out anything that would publish, deploy, spend money or change the machine outside `<tmp>`; check those by reading.

**By reading the code.** For names, defaults, flags, environment variables, endpoints, shortcuts, limits, versions, diagrams and "X does Y" sentences, find the line that decides it. Work in both directions: claim to code, and then code to claim, listing every public command, flag, setting and variable that no document mentions. `git log` on both files tells you when they parted.

Give each claim a verdict: **true**, **false**, **misleading** (true but leads the reader wrong) or **unverifiable**. On a large set, split documents between sub-agents and check every "false" yourself.

Done when every claim in the high-harm documents has a verdict and every public setting and command has been searched for in the docs.

## 3. Look at them as a reader

- **Findable**: starting from the README, how many hops to the answer? Take five real questions ("how do I add a plugin?") and time the search.
- **One kind at a time**: a lesson, a recipe, a reference and an explanation have different readers. Pages that mix them serve none.
- **One home per fact**: the same table in three places drifts in two of them. Say which one stays, and have the others link to it.
- **Why, not only what**: decisions a newcomer would undo because nobody wrote the reason. Those want an ADR.
- **Agent instructions**: does each line change behaviour, is it still true, or could the agent find it by looking? Every stale line is paid for in every session.
- **Words**: terms used differently from `GLOSSARY.md`, or never defined.

## 4. Choose what to recommend

Aim for 5 to 8 findings, ranked by harm times readers. Group small errors with one cause into one finding ("eleven paths still name the old folder"). Prefer, in order: correct it, delete it, generate or test it so it cannot drift, move it, and only then write something new. Fewer, truer pages is a good result.

## 5. Report

Read `<shared>/REPORT.md` now and follow it. For this skill:

- **Title of the report**: "What the docs of <repo> get wrong".
- **Facts**: claims tried, false, misleading; time from clone to running by following the README, or the step where it stopped.
- **Evidence grade**: `Ran it`, `Contradicted by code`, or `Reader test`.
- **Visual**: the sentence as it stands beside the code or output that contradicts it; the corrected text as a diff; a timeline for a failed quickstart; a map of documents and readers with the gaps marked.
- **Sections**: *Who is misled* (the reader, the moment, the consequence), *What is true* (with `file:line`, and since which commit), *The new text* (ready to paste, in the document's own voice), *How to keep it true* (a check in CI, generated from the source, or a single home).

## 6. Build the pick

1. If the finding needs a decision (which behaviour is intended, the code's or the document's?), call the Skill tool with "mattpocock-skills:grilling". Sometimes the document is right and the code is the bug.
2. Write in the document's existing voice and language. For agent instructions, follow "mattpocock-skills:writing-for-agents"; for terms and decisions, "mattpocock-skills:domain-modeling".
3. Check the new text as strictly as the old: run its commands, open its links, rerun `check-docs.mjs`.
4. Add the check that would have caught it, where one is cheap. Commit only as the user or the project's instructions say.
