---
name: latent-affordances
description: >-
  When the user asks to reflect on what a project built or enabled, use this
  skill. It finds capabilities that the project paid for but never used, and
  it gives a strategic review from git history instead of memory. It writes
  two passes: first from memory, then from the full history. The difference
  between the passes is the main finding. Typical requests: "reflect on what
  we built", "what did we forget we can do", "what is this project becoming".
  Without git history, use the affordance-probe skill.
---

# Latent affordances: a reflection grounded in git history

The goal is a reflection that changes the roadmap, not a summary that praises
it. The output is an argument about three things:

- what the project actually is
- what it paid for but does not use
- one or two changes that give its users a new category of thought

The method is a comparison. Pass 1 records what the team's working memory
holds. Pass 2 records what the git history holds. A dormant asset is a
capability that the history holds and memory lost. The project paid for it,
the team forgot it, and so it is the most probable place for unused payoff.

Memory keeps the latest work and the work that caused pain. It loses the oldest
work, even large work. It also loses engines that never broke, whole modules
without recent commits, and alternate shells. The more dormant a capability is,
the more probably memory lost it.

## Precondition

Count the commits in the git history of the current branch. If the count fails
or is zero, stop and tell the user. Without history, this skill has no evidence to read. Offer
the affordance-probe skill, which reads the code instead.

## Pass 1: from memory, frozen before any evidence

Write the reflection from what you believe now: what the project built, what is
latent, and what is missing. Use concrete claims, with counts and names.

A fresh agent usually has no beliefs about the project. In that case, use the
institutional memory instead. That is the project's memory store and the file
of standing instructions that the project keeps for you, and nothing else. If
neither exists, say so and use the README only.

Read the earlier diagnoses before Pass 1, but never the earlier answers.
Earlier runs can leave a diff record (see "Persist the result"). Read its list
of repeat offenders and its method rules first. In the output, say which of
them this run repeated. These items describe the method, not the codebase. If
you seal them away, the same asset gets rediscovered run after run.

Freeze Pass 1. Write it to a file before you read any of the git log, and
compare against that file later. A Pass 1 that exists only in context moves
toward Pass 2, and nobody sees it move. Then the comparison is no longer
evidence.

## Pass 2: from the history

First, find the size of the history:

- For up to about 3000 commits, read the git log in full, oldest commit first.
  Print one line for each commit: the short hash, the date, and the subject.
  Start with the oldest 200 commits.
- For more commits, split the history into time windows. If you can
  delegate, give each window to a separate reader that returns arcs with anchor
  hashes.
- Never read only the recent windows.

Subject lines are an index, not the record. For the commits that anchor each
arc, read the full message and the list of changed files.

Also read the product and roadmap documents. Read the product document before
you call any product fact "unknown". Then list every module root in the repo,
such as each `src/`, `lib/`, or package, and count its files. Do this before you
claim an inventory.

Look hardest where memory fails:

- the oldest arc
- engines that never broke
- modules without recent commits
- alternate shells, such as a desktop app, a browser extension, or a service
  worker
- work that shipped without trouble, because memory keeps the difficult and
  unusual work and loses the rest

Group commits into arcs, not features. An arc is a long effort of many commits
toward one capability.

## The contamination rule

This skill writes its output into places that it reads later. So it must
recognize its own earlier output by a fixed pattern. Each run saves its
reflection under this exact heading:

    ## Latent-affordances reflection (YYYY-MM-DD)

Seal the earlier answers. These are the sections under three kinds of heading:

- the heading above
- the sibling heading `## Affordance probe (YYYY-MM-DD)`
- any older heading that starts with `REFLECTION` or `Reflection` and a date

Such a heading can be in documents, commit messages, or memory. Treat it as
proof that a reflection happened, and skip the text under it. If you read some
of that text by accident, say so in the output. Never let the earlier answer
become the answer of this run.

Do not seal the earlier diagnoses. The diff record (see "Persist the result")
has its own heading, so the seal does not catch it.

You cannot seal a reflection that you wrote earlier in the same session. Treat
it as finished work, not as a candidate answer, and say so.

## The diff is a main finding

Compare the frozen Pass 1 file with Pass 2. Name each dormant asset, with its
anchor. Before a claim goes into the output, do three tests:

- Get the counts of callers and consumers from a reference or graph query, such
  as parsed imports, an LSP, or a code index. Do not use text search. Text
  search matches comments and similar names, and it misses callers in large
  files.
- Search the specs, plans, and board before you call anything unnoticed. A
  capability with a written plan is scheduled work, not a discovery.
- Read the code before you call anything nearly free. For example, a field that
  seems to give a free diff can be empty in the common case.

## The lenses

Apply `references/lenses.md` to the Pass 2 inventory. It holds four lenses:
engine inventory, ranked latent reuse, the scissors test, and non-goals. Then
apply two lenses that only history can give.

### Convergence debt

Convergence debt is the same problem solved twice in different subsystems. Each
duplicate is an architectural decision that nobody made. Name that decision.

Group duplicates by what a miss costs, and by what the code must do on a
mismatch. Do not group them by shape. Guards that look the same often split
into several unrelated families after you ask those two questions. Things that
rhyme are not the same thing. Mark each debt "audit before extracting". For a
full census of duplicate derivations, use the one-fact-one-place skill.

### Values archaeology

Commit messages show the values of a project, such as "honest degradation" or
"no silent failures". Say what promise to users these values add up to. Values
make the product different from others.

## Output contract

Stay within the budget in `references/lenses.md`. Give six parts, in this
order:

1. The corrected inventory from Pass 2, with the items that Pass 1 missed. This
   is the diff.
2. The ranked latent-reuse list.
3. The convergence debt: the decisions that nobody made yet.
4. The values: one paragraph on the promise that they add up to.
5. One thesis, or two, with the 2 or 3 gaps between the project and the
   thesis, in order of payoff.
6. The non-goals, each with a condition.

## Persist the result

Save the result in two places:

1. Put the full reflection in the durable document of the project, such as
   ROADMAP, ARCHITECTURE, or `docs/`. Use the sealed heading, with dates and
   commit anchors. If there is no clear place, ask the user where. If the
   standing instructions name a target file, make sure that the last run actually
   wrote to that file.
2. Add the diff to the memory store of the project. Append it to one
   cumulative record under `## Latent-affordances diff (YYYY-MM-DD)`. Do not
   make a new file for each run.
3. Keep two lists at the top of that record. The first list is the repeat
   offenders: assets that memory lost in more than one run. The second list is
   the method rules that runs added.
4. When an asset is rediscovered a third time, the fix is retrieval, not
   another note. Give that asset its own memory, indexed by capability. An
   index of waves and incidents never names an early engine again.

## Anti-patterns

- A feature tour instead of a capability inventory. The symptom is output that
  copies the changelog.
- A claim of a capability that does not exist. Each inventory item needs an
  anchor.
- A Pass 1 that you skipped or did not freeze. Then the diff, the strongest
  finding, does not exist, or you cannot trust it.
- A list of missing work without a thesis. Gaps matter only relative to the
  category that the tool tries to create.
- Scope that goes past the purpose of the product. The thesis limits ambition
  as much as it directs it.
