---
name: park-with-a-condition
description: >-
  When you defer work, write a TODO, add a lint suppression or an allowlist
  entry, or record a follow-up, use this skill. Also use it to audit a board
  or a roadmap that keeps growing. It makes parked work come back instead of
  rotting. Typical requests: "what did we forget", "why does this board only
  grow", "is this still needed".
---

# Park with a condition

Deferred work does not come back because someone remembers it. It comes back
because something tests a condition.

## The rule

A deferral names a condition, never a plan.

Here is an example of the failure, from a suppression file:

```
// THIS ENTRY EXPIRES WITH THE FIX. Branch fix/some-branch owns it;
// delete this override when that lands.
```

Nobody ever created that branch. A different change fixed the defect. The lint
rule stopped firing. The override and its 25 lines of justification stayed for
weeks.

It stayed because its trigger named a plan. The plan disappeared. The
condition became true, but nothing tested the condition. The correct condition
was `this rule no longer fires on this file`. That condition was true for weeks,
and one command can test it.

A plan is a guess about the future. A condition is a fact about the present.
Only a condition can be tested today.

## Conditions that a person or a script can test

Use these conditions, in this order of preference:

- A rule goes quiet: this lint rule no longer fires on this file.
- A symbol is gone: this function, flag, or branch no longer exists in the
  tree.
- A file is gone, or a path no longer resolves.
- A count reaches N: a ratchet, a failure count, or the size of a clone family.
- A named test passes. "The suite" is not a name.
- A date passes. This is the weakest condition. Use it only together with one
  of the conditions above.
- `human`: a judgment call, with the question written out.

When someone writes a deferral, refuse these triggers: "when X lands", "after
the refactor", "once we have time", "in a follow-up PR", and any trigger that
names a person or a branch.

Make sure that the test actually tests. A lint rule forced on from the command
line does not beat a suppressing `overrides` entry. The override is the parked
item, so a simple test reports clean over everything that it must retire. Also,
a formatter can exit with 0 and report warnings. An exit-code test then prints
`ok` over every deferral aimed at it. Read the output of the tool, not its
status.

## Four cells, or it is not actionable

Every parked row needs four cells:

1. What it is: the defect or the decision, in one sentence.
2. The default on silence: the outcome of no action at all.
3. The cost of a wrong default: who gets hurt, and how much.
4. The condition, from the list above.

A row with the first three cells and no fourth is the failure above in table
form. It looks like diligence and acts like rot.

## In an issue tracker

A tracker often makes the weak form the easy form. Many trackers let you defer
an issue until a date, and a date is the weakest condition. So follow these
rules:

- Write the testable condition in the issue, in one of the forms above.
- Use the date only as a backstop that forces a new look, never as the
  condition.
- When the issue comes back, evaluate the condition. Do not just defer the
  issue again.

## A board is not a log

Boards grow because work streams add rows and nothing removes them. Split the
board in two. The board holds only open rows. Closed rows move to a dated
archive, and nobody reads the archive to make decisions.

Then count the board rows, and let the count go only down. A ratchet is a
condition too. The number can fall but cannot rise. Nobody can add a row
without closing one, and closing a row is the only way the number moves. Put
existing debt into the baseline, and write the reason in the baseline file,
where the diff is the review.

A minimal ratchet as a gate step:

```bash
baseline=$(head -1 .ratchet/board-open-rows)   # line 1: the number; below it: why
current=$(grep -c '^| open' BOARD.md || true)  # grep -c exits 1 on zero matches
if [ "$current" -gt "$baseline" ]; then
  echo "board grew: $current > $baseline"; exit 1
elif [ "$current" -lt "$baseline" ]; then
  echo "board shrank to $current: lower the baseline"
fi
echo "ratchet ok: $current open rows (baseline $baseline)"
```

The last line is important. A gate must print what it counted (see the
earn-the-green skill).

One activity can grow a board legitimately: transcription. Transcription
records work that someone already found, but that had no durable home. Raise
the baseline for transcription, on purpose and in writing. Never raise it to
unblock yourself.

## Durable and named

Keep review reports, findings files, and ledgers in a durable place. That is
the repository, or the issue tracker of the project. A report in a session
scratch folder is enforced by nothing, and the session deletes it.

A durable file also needs a name that something points to. A fresh session
never opens a document that no always-loaded instruction names. Point to the
document from the file that every session reads.

Write findings to the durable file as you work, not at the end. Agents can stop
in the middle of a task. An agent that writes as it works loses nothing.

## Patterns that work

- Self-retiring entries. An allowlist detects its own stale rows, and it
  refuses to pass until someone deletes them. This pattern pushes a ratchet
  down instead of up.
- Conditions in the artifact, not in memory. Put the condition in a stamp, a
  baseline file, or an annotation: a place that a gate reads.
- Blocking instead of warning. A rotting entry can sit in plain text for weeks.
  Visibility is not a mechanism.

## The audit

For a board, a roadmap, a configuration, or a codebase, follow these steps:

1. Search for the deferral vocabulary: `TODO`, `FIXME`, `expires`,
   `delete this when`, `until … lands`, `parked`, `deferred`, `owed`,
   `follow-up`, `left undone`.
2. For each hit, find out whether it has a condition. Then find out whether
   someone can test that condition today.
3. Evaluate every condition now. Some conditions are already true. Those
   entries are the rot, and they are the finding.
4. For each entry without a condition, write one. If an entry cannot have a
   condition, say so plainly, and mark it `human` with the question.
5. Report four numbers: the total parked, the number with a testable
   condition, the number that are ready to retire now, and the number with no
   default and no cost recorded.

A parked item that nobody can retire is not deferred work. It is a decision
that nobody made, written down to look like a decision that someone made.
