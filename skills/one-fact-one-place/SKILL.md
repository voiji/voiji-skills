---
name: one-fact-one-place
description: >-
  When you hunt for duplicate derivations, use this skill: one fact computed
  in two places, where the copies can silently disagree. Typical requests are
  "find the clones", "why did these two disagree", "audit for drift", and "is
  this derived twice". Run it as a census over a codebase, or before and after
  a refactor that copies logic.
---

# One fact, one place

## The defect

One fact is derived in two places, the copies can disagree, and the
disagreement looks plausible instead of loud: a width that is slightly wrong, a
font that exists, a count that looks right. So a green suite and a careful
review both miss it.

The second copy is almost always correct at the time of writing. It drifts
because something else moved. So the question is not "was this correct?". The
question is "what must change for these copies to disagree?"

## Every finding needs a failure scenario

Give the input that makes the copies disagree, and what breaks then. A finding
without a scenario is a tidiness note. Label it as one, and rank it last. This
is the difference between a census that people act on and a list that people
skim.

A search finds the string, not the fact. Two instances of `999px` are a
duplicate only if they stand for the same derived value. One can be a
breakpoint, and the other a border radius.

A copy can stay where the divergence is the feature. For example, a frozen
rectangle stops tracking its source on purpose, because the user asked for the
freeze. Say so in the census, so that nobody "fixes" it.

## Where to look

Start with the first item. It gives the most findings.

- Comments that claim a link: "Same predicate as X", "Matches the other file",
  "Copied verbatim from". Nothing enforces these sentences.
- Lookalike predicates: `is*`, `can*`, `should*`, and `has*` functions that have
  a near-twin. Read them in pairs, and ask for the input on which they disagree.
- Two encodings of one quantity, such as a range documented as 0 to 255 that is
  actually 0 to 1.
- A reference implementation in the tests that clamps a value, where production
  does not.
- Facts that are not symbols: breakpoints, magic numbers, paths, string
  literals, and ordering assumptions.
- Parallel arrays that people maintain by hand, such as `NAMES` and `VALUES`.
- One value in two languages, such as CSS and TypeScript.
- Test doubles of a type that the project owns. A chained cast such as
  `as unknown as T` turns off the only check that can notice the drift.

## Method

1. Set the scope before you sweep. Write down the directories and the kinds of
   fact that you did not sweep.
2. Read the code before you list a finding. Notes and boards go stale.
3. Rank the copies that already drifted first. Report each one with what the
   user sees.
4. Write the census as you work, in a durable place, because agents can stop in
   the middle of a task.
5. Fix what is cheap and clearly right, if the user asked for fixes. Estimate
   the cost of the rest.

## The cure, in order

1. Delete the copy and derive the value from the source. Always try this first.
2. Merge the copies into one, and let each caller pass what differs.
3. Add a mechanical link, for copies that truly cannot merge: a
   `@mirrors path#symbol` annotation plus a gate that compares the two. Annotate
   only true identical pairs.
4. Add a count that can only go down, for debt that is too large to clear now.
   A green count means "no new copies", not "no copies".
5. Add an allowlist entry with a written reason and a testable condition (see
   the park-with-a-condition skill). This is the last resort.

Never rely on a rule such as "update B after A changes". That rule is a third
thing to keep in sync.

## Traps

- The fix ships with no test of the merged code. One merge cited 25 existing
  tests, and all 25 called the other function. After a merge, break the merged
  code and watch the test go red (see the earn-the-green skill).
- Merging can be the wrong decision. One "obvious" merge of two fallback paths
  brought back a bug that was just fixed. Check what the callers of each copy
  depend on first.
- Drift appears when branches merge. One branch deleted a duplicated function,
  and another branch annotated both copies. The merge brought the deleted
  function back without a conflict. Type-check after every merge, and read the
  files that merged quietly.

## Output

The census holds these sections:

- already drifted: each item with its failure scenario and what the user sees
- can drift: each item with the input that makes the copies disagree
- tidiness notes: items without a failure scenario
- legitimate copies: places where the divergence is the feature, and why
- checked and found clean: what you swept, and how, so that the next pass does
  not sweep it again
- not swept: the scope list from the first Method step
- fixed in this pass: each fix with the test that proves it

If the same kind of copy keeps coming back, propose a gate for it. Say what the
gate cannot see.
