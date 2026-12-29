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

Nobody ever created that branch. A different change fixed the defect, and the
lint rule stopped firing. The override stayed for weeks, because its trigger
named a plan. The correct condition was `this rule no longer fires on this
file`. One command can test it.

A plan is a guess about the future. A condition is a fact about the present.
Only a condition can be tested today.

## Conditions that a person or a script can test

Use these conditions, in this order of preference:

- A rule goes quiet: this lint rule no longer fires on this file.
- A symbol is gone: this function, flag, or branch no longer exists in the
  tree.
- A file is gone, or a path no longer resolves.
- A count reaches N: a failure count, or the size of a clone family.
- A named test passes. "The suite" is not a name.
- A date passes. This is the weakest condition. Use it only as a backstop that
  forces a new look, together with one of the conditions above. The same is true
  for the "defer until" date of an issue tracker.
- `human`: a judgment call, with the question written out.

When someone writes a deferral, refuse these triggers: "when X lands", "after
the refactor", "once we have time", "in a follow-up PR", and any trigger that
names a person or a branch.

Make sure that the test can see the parked item. For example, a lint rule forced
on from the command line does not beat a suppressing `overrides` entry. So a
simple test reports clean over everything that it must retire. Read the output
of the tool, not its exit status.

## Four cells, or it is not actionable

Every parked row needs four cells:

1. What it is: the defect or the decision, in one sentence.
2. The default on silence: the outcome of no action at all.
3. The cost of a wrong default: who gets hurt, and how much.
4. The condition, from the list above.

A row with the first three cells and no fourth looks like diligence and acts
like rot.

## Where the condition lives

Put the condition where a gate or a person reads it: next to the suppression, in
the baseline file, or in the issue. Do not put it in a session scratch folder,
because the session deletes it.

The best entry retires itself. For example, an allowlist check fails on its own
stale rows until someone deletes them. A warning that blocks nothing can sit in
plain text for weeks.

A board holds only open rows. Move closed rows to a dated archive. If the board
only grows, add a gate that prints the number of open rows and fails when it
rises above a recorded baseline. Raise the baseline only in writing, with the
reason, and never to unblock yourself.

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
