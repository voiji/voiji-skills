# The history pass

Use this pass when the project has git history and the user wants a reflection
on what the project built. It adds a third source of evidence to the probe: the
capabilities that the team built and then forgot.

Skip this pass if the current branch has no commits, or if its history is one
squashed import. Say in the output that you skipped it.

## Freeze what the team remembers

Before you read the log, write down what the project believes about itself. Use
its memory store and its standing instructions for agents, if they exist. A
fresh session has no memory of its own, so do not invent one. If neither source
exists, use the claimed product from Pass 1.

Put this list in a file. A list that exists only in context moves toward what
you read next, and then the comparison proves nothing.

## Read the whole history

- For up to about 3000 commits, read the log in full, oldest commit first. Print
  one line for each commit: the short hash, the date, and the subject.
- For more commits, split the history into time windows, and cover all of them.
  Never read only the recent windows.
- Subject lines are an index, not the record. For the commits that anchor a long
  effort, read the full message and the list of changed files.

Group the commits into arcs. An arc is a long effort of many commits toward one
capability.

Look hardest where memory fails:

- the oldest arc
- engines that never broke
- modules without recent commits
- alternate shells, such as a desktop app, a browser extension, or a service
  worker

## What the history adds

- Dormant assets: capabilities that the history holds and the frozen list does
  not. Each one needs a commit hash and a `path#symbol` that still exists. Read
  the code before you list it. Then put it in the surplus list, with its mark.
- Convergence debt: one problem solved twice in different subsystems. Name the
  decision that nobody made. For a full census, use the one-fact-one-place
  skill.
- Values: the promise to users that the commit messages add up to, such as "no
  silent failures". One paragraph is enough.

If the same asset was forgotten in an earlier run too, another report does not
help. Give that asset its own entry in the memory of the project, named by what
it can do.
