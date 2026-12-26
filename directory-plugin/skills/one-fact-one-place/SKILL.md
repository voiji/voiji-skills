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
disagreement looks plausible instead of loud.

Both copies compute something, and both read correctly in review. When they
diverge, the wrong copy gives a believable answer: a width that is slightly
wrong, a font that exists, a count that looks right. So a green suite never
catches this class of defect, and competent reviewers miss it.

The second copy is almost always correct at the time of writing. It drifts
because something else moved. So "was this correct at the time of writing?" is
the wrong question. The right question is "what must change for these copies to
disagree?"

## The cure, in order

1. Delete the copy and derive the value from the source. Always try this first.
2. Merge the copies into one, and let each caller pass what differs. Two sites
   that need nearly the same thing usually differ by a parameter.
3. Add a mechanical link: a `@mirrors path#symbol` annotation plus a
   comparator gate. Use it only for copies that truly cannot merge. For
   example, one copy carries a written reason per entry that the other copy
   cannot express.
4. Add a ratchet: a count that can only go down, for debt that is too large to
   clear now.
5. Add an allowlist entry with a written reason. This is the last resort. It
   needs a testable retirement condition (see the park-with-a-condition skill).

Never rely on a rule to update the copies by hand. A rule like "update B after A changes" is a
third thing to keep in sync. It fails in the same way as the first two.

## When a copy can stay

A copy can stay where the divergence is the feature. For example, a frozen
rectangle stops tracking its source on purpose, because the user asked for the
freeze. That is not a duplicate derivation. Say so in the census, so that
nobody "fixes" it.

## Where to look

### Comments that claim a link

Most drift sits under a comment that claims agreement. Typical phrases are
"Same predicate as X", "Matches the other file", "Copied verbatim from", and
"Byte-for-byte the same derivation". Nothing enforces these sentences. Search
for this vocabulary of claimed agreement first. It gives the most findings.

### Lookalike predicates

Two functions answer almost the same question and disagree on a rare input.
Look at `is*`, `can*`, `should*`, `needs*`, and `has*` functions that have a
near-twin. No gate sees this shape. Find it by reading pairs and asking for the
input on which they disagree.

### Two encodings of one quantity

For example, a count of group sizes gets added to a count of extra copies. Or a
range documented as 0 to 255 is actually 0 to 1. The arithmetic looks correct
until something enforces the other unit.

### Drift between oracle and production

A reference implementation in the tests clamps a value that production does not
clamp. No gate knows that a file has a reference role.

### Facts that are not symbols

Examples are breakpoints, magic numbers with a shared meaning, string literals
that must match a value elsewhere, and paths that two places assert. Ordering
assumptions are also in this group. These facts cannot carry an annotation,
because a media query has no declaration to name. They need a search-based
ratchet or a shared token.

### Parallel arrays that people maintain by hand

Any set like `NAMES`, `VALUES`, and `REASONS` is a candidate. One such set
disagreed about which gates need a browser, and CI stayed red for seven pushes.

### Duplication across languages

A value in CSS and in TypeScript is usually invisible to every tool in the
project.

### Test doubles and stubs

A test double of a type that the project owns declares the surface of that type
again. When the real type gets wider, the double does not follow, and nothing
reports it. A chained cast such as `as unknown as T` turns off the only check
that can notice.

## Method

1. Set the scope before you sweep. On a large codebase, start with the search
   for claimed agreement, because it gives the most findings. Then read the
   lookalike predicates. Write down the directories and the kinds of fact that
   you did not sweep. That list goes in the output, so that nobody reads a
   partial census as a full one.
2. Rank the copies that already drifted first. A copy that is wrong now ranks
   above a copy that can go wrong later. Report each drifted copy with what the
   user sees.
3. Give every finding a failure scenario: the input that makes the copies
   disagree, and what breaks then. A finding without a scenario is a tidiness
   note. Label it as one, and rank it lower. This is the difference between a
   census that people act on and a list that people skim.
4. Check the code before you list a finding. Records go stale, and items
   recorded as open are often already closed. Read the code, not the note.
5. A search finds the string, not the fact. Two instances of `999px` are a
   duplicate derivation only for the same derived value. One instance can be a
   breakpoint, and the other a border radius with the same number.
6. Keep a section for "checked and found clean". It stops the next pass from
   sweeping the same ground again. That makes it the most useful part of the
   document, and the part that people read least. So be sure of it.
7. Fix what is cheap and clearly right, and estimate the cost of the rest. A
   census with trustworthy findings is worth more than a half-finished sweep.

## Traps

- The fix ships with no oracle. A merge of two copies cited 25 existing tests,
  and all 25 called the other function. An inverted new gate left them green.
  After you merge two derivations, the test must exercise the merged one.
  Mutate it to prove that it does (see the earn-the-green skill).
- The tooling repeats the defect that it targets. Expect this and look for it.
  Two drift gates shared a near-duplicate normalizer. A ratchet was almost
  written as a ceiling instead of an equality. Two ratchet files disagreed
  after a merge, and neither side was correct for the merged tree.
- Drift across work streams appears at merge time. The danger is in the files
  that merge automatically and quietly, not in the conflicts. One branch
  deleted a duplicated function, and another branch annotated both copies as
  mirrors. Each change was correct by itself. The annotation side brings back
  the deleted function without a warning. Type-check after every merge, and
  read the quiet files.
- A ratchet means "do not add more", not "there are none". Do not report a
  green ratchet as proof that there is no debt.
- Merging can be the wrong decision. One "obvious" merge of two fallback paths
  moved characters onto a path with a known, unfixed defect. That merge brought
  back a bug that was just fixed. Check what the callers of each copy depend on
  before you merge them.

## Output

Write a census document as you work, because agents can stop in the middle of a
task. Put it in a durable place that an always-loaded instruction names (see
the park-with-a-condition skill). It holds these sections:

- already drifted: each item with its failure scenario and what the user sees
- can drift: each item with the input that makes the copies disagree
- tidiness notes: items without a failure scenario, ranked last and labeled as
  such
- legitimate copies: places where the divergence is the feature, and why
- checked and found clean: what you swept, and how
- not swept: the scope list from the first Method step
- fixed in this pass: each fix with the oracle that proves it (see the
  earn-the-green skill)

## Mechanize it afterward

A census is a moment. Gates are the durable half. These gates are worth
building, roughly in order of value per line:

- Duplicate declaration bodies, hashed and ratcheted. Point the gate at `src/`,
  not only at `tests/`. Drift usually lives in production code, where
  duplication gates rarely look.
- `@mirrors path#symbol` plus a comparator, for pairs that cannot merge.
  Annotate only true byte-identical pairs. An annotation on a near-twin is a
  false claim that the gate then enforces forever.
- A ratchet on chained type assertions, because a laundering cast is how a
  double stops tracking what it doubles.
- Parity of tokens and configuration, for values that must match across files
  or languages.

Then report what the gates cannot see by design. That list is as useful as the
findings, and the next census starts there.
